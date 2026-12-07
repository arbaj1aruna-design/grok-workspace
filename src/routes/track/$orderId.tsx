import { createFileRoute } from "@tanstack/react-router";
import { STAGES, useShop, type Stage } from "@/lib/shop/store";
import { Empty, STAGE_LABEL, TadkaShell, inr } from "@/components/food/ui";

export const Route = createFileRoute("/track/$orderId")({
  head: () => ({ meta: [{ title: "Track order — Tadka" }] }),
  component: TrackPage,
});

function TrackPage() {
  const { orderId } = Route.useParams();
  const order = useShop((state) => state.orders.find((item) => item.id === orderId));
  if (!order) return <TadkaShell><Empty title="Order not on this device" body="It may have been placed somewhere else." to="/orders" action="Orders" /></TadkaShell>;
  const steps: Stage[] = [...STAGES];
  const index = steps.indexOf(order.stage as (typeof steps)[number]);
  return (
    <TadkaShell title={order.id}>
      <ol className="grid gap-2">
        {steps.map((stage, step) => (
          <li key={stage} className={`rounded-2xl px-4 py-3 text-sm ${order.stage === "cancelled" ? "bg-white text-[#6b7280]" : step <= index ? "bg-[#172b85] text-white" : "bg-white"}`}>
            {STAGE_LABEL[stage]}
          </li>
        ))}
      </ol>
      {order.stage === "cancelled" ? <p className="mt-3 text-sm">This order was cancelled.</p> : null}
      <p className="mt-4 text-sm">Total {inr(order.total)} · {order.payment === "cod" ? "Cash on delivery" : "Paid online"}</p>
    </TadkaShell>
  );
}
