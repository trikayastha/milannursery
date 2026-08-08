import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { formatNPR } from "@/lib/utils";

export default function AdminOrdersPage() {
  const db = getDb();
  const allOrders = db.select().from(orders).orderBy(desc(orders.createdAt)).all();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">Orders</h1>
      <p className="mt-1 text-sm text-soil-700/70">
        {allOrders.length} order{allOrders.length !== 1 ? "s" : ""}
      </p>

      <div className="mt-6 overflow-hidden rounded-lg border border-leaf-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-leaf-100 bg-leaf-50/50">
            <tr>
              <th className="px-4 py-3 font-medium text-soil-800">Order #</th>
              <th className="px-4 py-3 font-medium text-soil-800">Customer</th>
              <th className="px-4 py-3 font-medium text-soil-800">Phone</th>
              <th className="px-4 py-3 font-medium text-soil-800">Status</th>
              <th className="px-4 py-3 font-medium text-soil-800">Total</th>
              <th className="px-4 py-3 font-medium text-soil-800">Created</th>
            </tr>
          </thead>
          <tbody>
            {allOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-soil-700/60">
                  No orders yet
                </td>
              </tr>
            ) : (
              allOrders.map((order) => (
                <tr key={order.id} className="border-b border-leaf-50 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-leaf-800 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-soil-700">{order.customerName}</td>
                  <td className="px-4 py-3 text-soil-700">{order.customerPhone}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-leaf-100 px-2.5 py-0.5 text-xs font-medium text-leaf-800">
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-soil-700">{formatNPR(order.total)}</td>
                  <td className="px-4 py-3 text-soil-700/60">
                    {new Date(order.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
