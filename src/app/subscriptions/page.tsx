import { getSubscriptionPlans } from "@/lib/catalog";
import SubscriptionsClient from "./SubscriptionsClient";

export const metadata = { title: "Subscriptions" };

export default function SubscriptionsPage() {
  const plans = getSubscriptionPlans();
  return (
    <SubscriptionsClient
      plans={plans.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        inclusionsJson: p.inclusionsJson,
        cadence: p.cadence,
        price: p.price,
      }))}
    />
  );
}
