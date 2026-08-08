import { eq, sql } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import type { AppDatabase } from "@/db";
import {
  orders,
  orderLines,
  orderStatusEvents,
  productVariants,
  combos,
  comboItems,
  coupons,
  siteSettings,
} from "@/db/schema";
import {
  InventoryError,
  availableToSell,
  fulfillStock,
  releaseReservation,
} from "@/lib/inventory";
import { queueEmail } from "@/lib/email";

export const ORDER_STATUSES = [
  "received",
  "confirmed",
  "preparing",
  "ready_dispatched",
  "out_for_delivery",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  received: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready_dispatched", "cancelled"],
  ready_dispatched: ["out_for_delivery", "completed", "cancelled"],
  out_for_delivery: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export type CheckoutLine =
  | { type: "variant"; variantId: string; quantity: number }
  | { type: "combo"; comboId: string; quantity: number };

export type CheckoutInput = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  marketingEmail?: string;
  marketingConsent?: boolean;
  deliveryAddress: string;
  deliveryNotes?: string;
  couponCode?: string;
  idempotencyKey?: string;
  lines: CheckoutLine[];
};

export class OrderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderError";
  }
}

function nextOrderNumber(db: AppDatabase) {
  const count =
    db.select({ c: sql<number>`count(*)` }).from(orders).get()?.c ?? 0;
  return `MN-${String(count + 1).padStart(5, "0")}`;
}

function applyCoupon(
  db: AppDatabase,
  code: string | undefined,
  subtotal: number
) {
  if (!code) return { discount: 0, couponCode: undefined as string | undefined };
  const coupon = db
    .select()
    .from(coupons)
    .where(eq(coupons.code, code.toUpperCase()))
    .get();
  if (!coupon || !coupon.active) throw new OrderError("Invalid coupon code");
  const now = new Date().toISOString();
  if (coupon.startsAt && coupon.startsAt > now)
    throw new OrderError("Coupon is not active yet");
  if (coupon.endsAt && coupon.endsAt < now)
    throw new OrderError("Coupon has expired");

  let discount = 0;
  if (coupon.discountType === "percent") {
    discount = Math.round(subtotal * (coupon.discountValue / 100) * 100) / 100;
  } else {
    discount = Math.min(subtotal, coupon.discountValue);
  }
  return { discount, couponCode: coupon.code };
}

export function createOrder(db: AppDatabase, input: CheckoutInput) {
  if (!input.lines.length) throw new OrderError("Cart is empty");
  if (!input.customerName?.trim()) throw new OrderError("Name is required");
  if (!input.customerPhone?.trim()) throw new OrderError("Phone is required");
  if (!input.deliveryAddress?.trim())
    throw new OrderError("Delivery address is required");

  if (input.idempotencyKey) {
    const existing = db
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, input.idempotencyKey))
      .get();
    if (existing) return existing;
  }

  return db.transaction((tx) => {
    type ResolvedLine = {
      lineType: "variant" | "combo";
      variantId?: string;
      comboId?: string;
      title: string;
      sku?: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      fulfillmentJson?: string;
      reserve: { variantId: string; quantity: number }[];
    };

    const resolved: ResolvedLine[] = [];

    for (const line of input.lines) {
      if (line.quantity <= 0) throw new OrderError("Invalid quantity");

      if (line.type === "variant") {
        const variant = tx
          .select()
          .from(productVariants)
          .where(eq(productVariants.id, line.variantId))
          .get();
        if (!variant || !variant.published)
          throw new OrderError("Product variant unavailable");
        const available = availableToSell(variant.onHand, variant.reserved);
        if (available < line.quantity) {
          throw new InventoryError(
            `Insufficient stock for ${variant.sku}. Available: ${available}`
          );
        }
        resolved.push({
          lineType: "variant",
          variantId: variant.id,
          title: `${variant.sizeLabel}${variant.colorLabel ? ` / ${variant.colorLabel}` : ""}`,
          sku: variant.sku,
          quantity: line.quantity,
          unitPrice: variant.price,
          lineTotal: variant.price * line.quantity,
          reserve: [{ variantId: variant.id, quantity: line.quantity }],
        });
      } else {
        const combo = tx
          .select()
          .from(combos)
          .where(eq(combos.id, line.comboId))
          .get();
        if (!combo || !combo.published)
          throw new OrderError("Combo unavailable");
        const items = tx
          .select()
          .from(comboItems)
          .where(eq(comboItems.comboId, combo.id))
          .all();
        if (!items.length) throw new OrderError("Combo has no items");

        const reserve: { variantId: string; quantity: number }[] = [];
        const fulfillment: unknown[] = [];
        for (const item of items) {
          const variant = tx
            .select()
            .from(productVariants)
            .where(eq(productVariants.id, item.variantId))
            .get();
          if (!variant) throw new OrderError("Combo component missing");
          const qty = item.quantity * line.quantity;
          const available = availableToSell(variant.onHand, variant.reserved);
          if (available < qty) {
            throw new InventoryError(
              `Combo unavailable — ${variant.sku} out of stock`
            );
          }
          reserve.push({ variantId: variant.id, quantity: qty });
          fulfillment.push({
            variantId: variant.id,
            sku: variant.sku,
            quantity: qty,
          });
        }

        resolved.push({
          lineType: "combo",
          comboId: combo.id,
          title: combo.name,
          sku: `COMBO-${combo.slug}`,
          quantity: line.quantity,
          unitPrice: combo.sellPrice,
          lineTotal: combo.sellPrice * line.quantity,
          fulfillmentJson: JSON.stringify(fulfillment),
          reserve,
        });
      }
    }

    // Aggregate reservations by variant to avoid double-counting issues mid-loop
    const reserveMap = new Map<string, number>();
    for (const r of resolved) {
      for (const item of r.reserve) {
        reserveMap.set(
          item.variantId,
          (reserveMap.get(item.variantId) ?? 0) + item.quantity
        );
      }
    }

    for (const [variantId, quantity] of reserveMap) {
      const variant = tx
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, variantId))
        .get()!;
      const available = availableToSell(variant.onHand, variant.reserved);
      if (available < quantity) {
        throw new InventoryError(
          `Insufficient stock for ${variant.sku}. Available: ${available}`
        );
      }
      tx.update(productVariants)
        .set({
          reserved: variant.reserved + quantity,
          updatedAt: sql`(datetime('now'))`,
        })
        .where(eq(productVariants.id, variantId))
        .run();
    }

    const subtotal = resolved.reduce((s, l) => s + l.lineTotal, 0);
    const { discount, couponCode } = applyCoupon(tx as unknown as AppDatabase, input.couponCode, subtotal);
    const total = Math.max(0, subtotal - discount);
    const orderId = uuid();
    const orderNumber = nextOrderNumber(tx as unknown as AppDatabase);

    tx.insert(orders)
      .values({
        id: orderId,
        orderNumber,
        status: "received",
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        customerEmail: input.customerEmail?.trim() || null,
        marketingEmail: input.marketingConsent
          ? input.marketingEmail?.trim() || input.customerEmail?.trim() || null
          : null,
        marketingConsent: Boolean(input.marketingConsent),
        deliveryAddress: input.deliveryAddress.trim(),
        deliveryNotes: input.deliveryNotes?.trim() || null,
        paymentMethod: "cod",
        subtotal,
        discount,
        total,
        couponCode: couponCode ?? null,
        idempotencyKey: input.idempotencyKey ?? null,
      })
      .run();

    for (const line of resolved) {
      tx.insert(orderLines)
        .values({
          id: uuid(),
          orderId,
          lineType: line.lineType,
          variantId: line.variantId ?? null,
          comboId: line.comboId ?? null,
          title: line.title,
          sku: line.sku ?? null,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.lineTotal,
          fulfillmentJson: line.fulfillmentJson ?? null,
        })
        .run();
    }

    tx.insert(orderStatusEvents)
      .values({
        id: uuid(),
        orderId,
        fromStatus: null,
        toStatus: "received",
        note: "Order placed",
      })
      .run();

    const ownerEmail =
      tx
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, "owner_email"))
        .get()?.value ?? "owner@milannursery.local";

    queueEmail(tx as unknown as AppDatabase, {
      to: ownerEmail,
      subject: `New order ${orderNumber}`,
      body: `New COD order ${orderNumber} for ${input.customerName} — total NPR ${total}. Phone: ${input.customerPhone}.`,
      meta: { orderId, type: "owner_new_order" },
    });

    if (input.customerEmail) {
      queueEmail(tx as unknown as AppDatabase, {
        to: input.customerEmail,
        subject: `We received your order ${orderNumber}`,
        body: `Thank you ${input.customerName}. Your COD order ${orderNumber} (NPR ${total}) has been received.`,
        meta: { orderId, type: "customer_received" },
      });
    }

    return tx.select().from(orders).where(eq(orders.id, orderId)).get()!;
  });
}

export function transitionOrderStatus(
  db: AppDatabase,
  orderId: string,
  toStatus: OrderStatus,
  actorId?: string,
  note?: string
) {
  return db.transaction((tx) => {
    const order = tx.select().from(orders).where(eq(orders.id, orderId)).get();
    if (!order) throw new OrderError("Order not found");
    const from = order.status as OrderStatus;
    if (!ALLOWED_TRANSITIONS[from]?.includes(toStatus)) {
      throw new OrderError(`Cannot move from ${from} to ${toStatus}`);
    }

    const lines = tx
      .select()
      .from(orderLines)
      .where(eq(orderLines.orderId, orderId))
      .all();

    if (toStatus === "cancelled") {
      for (const line of lines) {
        if (line.lineType === "variant" && line.variantId) {
          releaseReservation(tx as unknown as AppDatabase, line.variantId, line.quantity, orderId);
        } else if (line.lineType === "combo" && line.fulfillmentJson) {
          const items = JSON.parse(line.fulfillmentJson) as {
            variantId: string;
            quantity: number;
          }[];
          for (const item of items) {
            releaseReservation(
              tx as unknown as AppDatabase,
              item.variantId,
              item.quantity,
              orderId
            );
          }
        }
      }
    }

    if (
      toStatus === "ready_dispatched" ||
      (toStatus === "completed" &&
        !["ready_dispatched", "out_for_delivery", "completed"].includes(from))
    ) {
      // Fulfill on ready_dispatched (or completed if skipped)
      const alreadyFulfilled = ["ready_dispatched", "out_for_delivery", "completed"].includes(
        from
      );
      if (!alreadyFulfilled && toStatus === "ready_dispatched") {
        for (const line of lines) {
          if (line.lineType === "variant" && line.variantId) {
            fulfillStock(tx as unknown as AppDatabase, line.variantId, line.quantity, orderId);
          } else if (line.lineType === "combo" && line.fulfillmentJson) {
            const items = JSON.parse(line.fulfillmentJson) as {
              variantId: string;
              quantity: number;
            }[];
            for (const item of items) {
              fulfillStock(
                tx as unknown as AppDatabase,
                item.variantId,
                item.quantity,
                orderId
              );
            }
          }
        }
      }
    }

    tx.update(orders)
      .set({ status: toStatus, updatedAt: sql`(datetime('now'))` })
      .where(eq(orders.id, orderId))
      .run();

    tx.insert(orderStatusEvents)
      .values({
        id: uuid(),
        orderId,
        fromStatus: from,
        toStatus,
        actorId,
        note,
      })
      .run();

    return tx.select().from(orders).where(eq(orders.id, orderId)).get()!;
  });
}
