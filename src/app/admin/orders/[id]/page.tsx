import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, orderLines, orderStatusEvents } from "@/db/schema";
import { formatNPR } from "@/lib/utils";
import type { OrderStatus } from "@/lib/orders";
import { OrderStatusActions } from "./OrderStatusActions";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();
  const order = db.select().from(orders).where(eq(orders.id, id)).get();
  if (!order) notFound();

  const lines = db
    .select()
    .from(orderLines)
    .where(eq(orderLines.orderId, id))
    .all();

  const events = db
    .select()
    .from(orderStatusEvents)
    .where(eq(orderStatusEvents.orderId, id))
    .all();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Order {order.orderNumber}
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">
        Placed {new Date(order.createdAt).toLocaleString()}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-leaf-200 bg-white p-5">
          <h2 className="font-semibold text-leaf-800">Customer</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-soil-700/60">Name</dt>
              <dd className="text-soil-800">{order.customerName}</dd>
            </div>
            <div>
              <dt className="text-soil-700/60">Phone</dt>
              <dd className="text-soil-800">{order.customerPhone}</dd>
            </div>
            {order.customerEmail && (
              <div>
                <dt className="text-soil-700/60">Email</dt>
                <dd className="text-soil-800">{order.customerEmail}</dd>
              </div>
            )}
            <div>
              <dt className="text-soil-700/60">Delivery address</dt>
              <dd className="text-soil-800">{order.deliveryAddress}</dd>
            </div>
            {order.deliveryNotes && (
              <div>
                <dt className="text-soil-700/60">Notes</dt>
                <dd className="text-soil-800">{order.deliveryNotes}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-lg border border-leaf-200 bg-white p-5">
          <h2 className="font-semibold text-leaf-800">Status</h2>
          <p className="mt-2">
            <span className="rounded-full bg-leaf-100 px-3 py-1 text-sm font-medium text-leaf-800">
              {order.status.replace(/_/g, " ")}
            </span>
          </p>
          <div className="mt-4">
            <OrderStatusActions
              orderId={order.id}
              currentStatus={order.status as OrderStatus}
            />
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-leaf-200 bg-white p-5">
        <h2 className="font-semibold text-leaf-800">Line items</h2>
        <table className="mt-3 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-leaf-100">
              <th className="py-2 font-medium text-soil-800">Item</th>
              <th className="py-2 font-medium text-soil-800">SKU</th>
              <th className="py-2 font-medium text-soil-800">Qty</th>
              <th className="py-2 font-medium text-soil-800">Unit</th>
              <th className="py-2 font-medium text-soil-800">Total</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id} className="border-b border-leaf-50 last:border-0">
                <td className="py-2 text-soil-800">{line.title}</td>
                <td className="py-2 text-soil-700/70">{line.sku ?? "—"}</td>
                <td className="py-2 text-soil-700">{line.quantity}</td>
                <td className="py-2 text-soil-700">{formatNPR(line.unitPrice)}</td>
                <td className="py-2 text-soil-700">{formatNPR(line.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="pt-3 text-right text-soil-700/70">
                Subtotal
              </td>
              <td className="pt-3 text-soil-800">{formatNPR(order.subtotal)}</td>
            </tr>
            {order.discount > 0 && (
              <tr>
                <td colSpan={4} className="text-right text-soil-700/70">
                  Discount
                </td>
                <td className="text-soil-800">−{formatNPR(order.discount)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={4} className="pt-1 text-right font-semibold text-soil-800">
                Total
              </td>
              <td className="pt-1 font-semibold text-leaf-800">
                {formatNPR(order.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      {events.length > 0 && (
        <section className="mt-6 rounded-lg border border-leaf-200 bg-white p-5">
          <h2 className="font-semibold text-leaf-800">Status history</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {events.map((ev) => (
              <li key={ev.id} className="text-soil-700">
                <span className="text-soil-700/60">
                  {new Date(ev.createdAt).toLocaleString()}
                </span>
                {" — "}
                {ev.fromStatus ? `${ev.fromStatus} → ` : ""}
                {ev.toStatus}
                {ev.note && ` (${ev.note})`}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
