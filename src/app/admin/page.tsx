import Link from "next/link";
import { eq, desc, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  orders,
  leads,
  productVariants,
  products,
} from "@/db/schema";
import { isOutOfStock } from "@/lib/inventory";
import { formatNPR } from "@/lib/utils";

function getLast7DaysOrderStats(allOrders: (typeof orders.$inferSelect)[]) {
  const days: { date: string; label: string; count: number; revenue: number }[] =
    [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dateKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    days.push({ date: dateKey, label, count: 0, revenue: 0 });
  }

  const dayMap = Object.fromEntries(days.map((d) => [d.date, d]));

  for (const order of allOrders) {
    const orderDate = new Date(order.createdAt);
    orderDate.setHours(0, 0, 0, 0);
    const dateKey = orderDate.toISOString().slice(0, 10);
    if (dayMap[dateKey]) {
      dayMap[dateKey].count += 1;
      dayMap[dateKey].revenue += order.total;
    }
  }

  const totalRevenue = days.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = days.reduce((s, d) => s + d.count, 0);

  return { days, totalRevenue, totalOrders };
}

function OrdersBarChart({
  data,
}: {
  data: { label: string; count: number }[];
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const chartHeight = 120;

  return (
    <div className="mt-4">
      <svg
        viewBox={`0 0 ${data.length * 48} ${chartHeight + 40}`}
        className="w-full"
        role="img"
        aria-label="Orders per day for the last 7 days"
      >
        {data.map((d, i) => {
          const barHeight =
            d.count > 0 ? Math.max(4, (d.count / max) * chartHeight) : 0;
          const x = i * 48 + 8;
          const y = chartHeight - barHeight;
          return (
            <g key={d.label}>
              <rect
                x={x}
                y={y}
                width={32}
                height={barHeight}
                rx={4}
                className="fill-leaf-600"
              />
              <text
                x={x + 16}
                y={chartHeight + 16}
                textAnchor="middle"
                className="fill-soil-700 text-[8px]"
              >
                {d.label.split(",")[0]}
              </text>
              <text
                x={x + 16}
                y={y - 4}
                textAnchor="middle"
                className="fill-leaf-800 text-[9px] font-medium"
              >
                {d.count > 0 ? d.count : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function AdminDashboardPage() {
  const db = getDb();

  const newOrdersCount =
    db
      .select({ c: sql<number>`count(*)` })
      .from(orders)
      .where(eq(orders.status, "received"))
      .get()?.c ?? 0;

  const variants = db.select().from(productVariants).all();
  const outOfStockCount = variants.filter((v) =>
    isOutOfStock(v.onHand, v.reserved)
  ).length;

  const allLeads = db.select().from(leads).where(eq(leads.status, "new")).all();
  const leadsByType = allLeads.reduce<Record<string, number>>((acc, lead) => {
    acc[lead.type] = (acc[lead.type] ?? 0) + 1;
    return acc;
  }, {});

  const allOrders = db.select().from(orders).all();
  const { days, totalRevenue, totalOrders } = getLast7DaysOrderStats(allOrders);

  const recentOrders = db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(10)
    .all();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">
        Overview of store activity
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="New orders" value={newOrdersCount} href="/admin/orders" />
        <StatCard
          label="Out of stock variants"
          value={outOfStockCount}
          href="/admin/inventory"
        />
        <StatCard
          label="New leads"
          value={allLeads.length}
          href="/admin/leads"
        />
        <StatCard
          label="Total products"
          value={db.select({ c: sql<number>`count(*)` }).from(products).get()?.c ?? 0}
          href="/admin/products"
        />
      </div>

      <div className="mt-8 rounded-lg border border-leaf-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-leaf-800">
              Orders — last 7 days
            </h2>
            <p className="mt-1 text-xs text-soil-700/60">
              {totalOrders} order{totalOrders !== 1 ? "s" : ""} ·{" "}
              {formatNPR(totalRevenue)} revenue
            </p>
          </div>
        </div>
        <OrdersBarChart data={days} />
      </div>

      {Object.keys(leadsByType).length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-leaf-800">
            New leads by type
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(leadsByType).map(([type, count]) => (
              <span
                key={type}
                className="rounded-md border border-leaf-200 bg-white px-3 py-1.5 text-sm text-soil-800"
              >
                {type.replace(/_/g, " ")}: {count}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-leaf-800">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-leaf-700 hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-3 overflow-hidden rounded-lg border border-leaf-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-leaf-100 bg-leaf-50/50">
              <tr>
                <th className="px-4 py-3 font-medium text-soil-800">Order</th>
                <th className="px-4 py-3 font-medium text-soil-800">Customer</th>
                <th className="px-4 py-3 font-medium text-soil-800">Status</th>
                <th className="px-4 py-3 font-medium text-soil-800">Total</th>
                <th className="px-4 py-3 font-medium text-soil-800">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-soil-700/60">
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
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
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-soil-700">
                      {formatNPR(order.total)}
                    </td>
                    <td className="px-4 py-3 text-soil-700/60">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-leaf-200 bg-white p-4 transition hover:border-leaf-300 hover:shadow-soft"
    >
      <p className="text-sm text-soil-700/70">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-leaf-800">
        {value}
      </p>
    </Link>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-block rounded-full bg-leaf-100 px-2.5 py-0.5 text-xs font-medium text-leaf-800">
      {status.replace(/_/g, " ")}
    </span>
  );
}
