import { getDb } from "@/db";
import { subscriptionPlans } from "@/db/schema";
import { formatNPR } from "@/lib/utils";
import { PlanEditor } from "./PlanEditor";

export default function AdminSubscriptionsPage() {
  const db = getDb();
  const plans = db.select().from(subscriptionPlans).all();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-leaf-900">
        Subscriptions
      </h1>
      <p className="mt-1 text-sm text-soil-700/70">
        {plans.length} plan{plans.length !== 1 ? "s" : ""}
      </p>

      <div className="mt-6 space-y-4">
        {plans.length === 0 ? (
          <p className="text-sm text-soil-700/60">No subscription plans yet</p>
        ) : (
          plans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-lg border border-leaf-200 bg-white p-4"
            >
              <p className="mb-3 text-sm text-soil-700/60">
                {plan.slug} · {formatNPR(plan.price)} / {plan.cadence}
              </p>
              <PlanEditor
                id={plan.id}
                name={plan.name}
                price={plan.price}
                published={plan.published}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
