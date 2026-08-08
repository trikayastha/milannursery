import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { LeadStatusButton, LeadTypeFilter } from "./LeadsClient";

export default function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = searchParams;
  return (
    <Suspense fallback={<div className="text-sm text-soil-700/60">Loading…</div>}>
      <LeadsContent searchParams={params} />
    </Suspense>
  );
}

async function LeadsContent({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const db = getDb();
  const allLeads = type
    ? db.select().from(leads).where(eq(leads.type, type)).orderBy(desc(leads.createdAt)).all()
    : db.select().from(leads).orderBy(desc(leads.createdAt)).all();

  const types = [
    ...new Set(db.select({ type: leads.type }).from(leads).all().map((l) => l.type)),
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">Leads</h1>
      <p className="mt-1 text-sm text-soil-700/70">
        {allLeads.length} lead{allLeads.length !== 1 ? "s" : ""}
      </p>

      <div className="mt-4">
        <Suspense>
          <LeadTypeFilter types={types} />
        </Suspense>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-leaf-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-leaf-100 bg-leaf-50/50">
            <tr>
              <th className="px-4 py-3 font-medium text-soil-800">Type</th>
              <th className="px-4 py-3 font-medium text-soil-800">Name</th>
              <th className="px-4 py-3 font-medium text-soil-800">Contact</th>
              <th className="px-4 py-3 font-medium text-soil-800">Status</th>
              <th className="px-4 py-3 font-medium text-soil-800">Created</th>
              <th className="px-4 py-3 font-medium text-soil-800">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allLeads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-soil-700/60">
                  No leads yet
                </td>
              </tr>
            ) : (
              allLeads.map((lead) => (
                <tr key={lead.id} className="border-b border-leaf-50 last:border-0">
                  <td className="px-4 py-3 text-soil-700">
                    {lead.type.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3 font-medium text-soil-800">
                    {lead.name}
                  </td>
                  <td className="px-4 py-3 text-soil-700">
                    {[lead.phone, lead.email].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-leaf-100 px-2.5 py-0.5 text-xs font-medium text-leaf-800">
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-soil-700/60">
                    {new Date(lead.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {lead.status !== "contacted" && (
                        <LeadStatusButton leadId={lead.id} status="contacted" />
                      )}
                      {lead.status !== "closed" && (
                        <LeadStatusButton leadId={lead.id} status="closed" />
                      )}
                    </div>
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
