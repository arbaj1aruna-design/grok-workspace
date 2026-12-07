import { createFileRoute, Link } from "@tanstack/react-router";
import { useHydrated, useShop } from "@/lib/shop/store";
import { Empty, STAGE_LABEL, TadkaShell, inr } from "@/components/food/ui";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "Orders — Tadka" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const ready = useHydrated();
  const orders = useShop((state) => state.orders);
  if (!ready) return <TadkaShell><div className="tadka-skel h-32 rounded-2xl" /></TadkaShell>;
  if (!orders.length) return <TadkaShell><Empty title="No orders yet" body="A placed order shows up here with its real status." to="/" action="Start shopping" /></TadkaShell>;
  return (
    <TadkaShell title="Your orders">
      <div className="grid gap-2">
        {orders.map((order) => (
          <Link key={order.id} to="/track/$orderId" params={{ orderId: order.id }} className="rounded-2xl bg-white p-4 text-[#111827] no-underline">
            <span className="font-medium">{order.id}</span>
            <span className="mt-1 block text-sm text-[#6b7280]">{STAGE_LABEL[order.stage]} · {inr(order.total)}</span>
          </Link>
        ))}
      </div>
    </TadkaShell>
  );
}
