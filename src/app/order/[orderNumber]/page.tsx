import { notFound } from "next/navigation";
import Link from "next/link";
import { getOrderByNumber } from "@/lib/catalog";
import { formatNPR } from "@/lib/utils";

const statusCopy: Record<string, string> = {
  received: "We have received your order.",
  confirmed: "Your order has been confirmed.",
  preparing: "Your order is being prepared.",
  ready_dispatched: "Your order is ready or has been dispatched.",
  out_for_delivery: "Your order is on the way.",
  completed: "Your order has been completed.",
  cancelled: "Your order has been cancelled.",
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = getOrderByNumber(orderNumber);
  if (!order) notFound();

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-sm uppercase tracking-wide text-leaf-700">
        Order confirmation
      </p>
      <h1 className="mt-2 font-display text-4xl">{order.orderNumber}</h1>
      <p className="mt-3 text-soil-700/80">
        {statusCopy[order.status] || order.status}
      </p>

      <div className="mt-8 grid gap-6 rounded-2xl bg-white p-6 shadow-soft md:grid-cols-2">
        <div>
          <p className="font-semibold">Customer</p>
          <p className="mt-2 text-sm text-soil-700/80">
            {order.customerName}
            <br />
            {order.customerPhone}
            {order.customerEmail ? (
              <>
                <br />
                {order.customerEmail}
              </>
            ) : null}
          </p>
          <p className="mt-4 font-semibold">Delivery</p>
          <p className="mt-2 text-sm text-soil-700/80">{order.deliveryAddress}</p>
          <p className="mt-4 text-sm font-medium text-leaf-800">
            Payment: Cash on Delivery
          </p>
        </div>
        <div>
          <p className="font-semibold">Items</p>
          <ul className="mt-3 space-y-2 text-sm">
            {order.lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3">
                <span>
                  {l.title} × {l.quantity}
                </span>
                <span>{formatNPR(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-leaf-100 pt-4">
            {order.discount > 0 && (
              <p className="text-sm text-soil-700/70">
                Discount −{formatNPR(order.discount)}
              </p>
            )}
            <p className="font-display text-2xl text-leaf-800">
              Total {formatNPR(order.total)}
            </p>
          </div>
        </div>
      </div>

      <Link href="/shop" className="btn-secondary mt-8">
        Continue shopping
      </Link>
    </div>
  );
}
