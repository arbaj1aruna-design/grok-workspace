import { createFileRoute, Link } from "@tanstack/react-router";
import { useShop } from "@/lib/shop/store";
import { Empty, STAGE_LABEL, TadkaShell, inr } from "@/components/food/ui";

export const Route = createFileRoute("/order/$orderId")({
  head: () => ({ meta: [{ title: "Order confirmation — Tadka" }] }),
  component: ReceiptPage,
});

function ReceiptPage() {
  const { orderId } = Route.useParams();
  const order = useShop((state) => state.orders.find((item) => item.id === orderId));
  if (!order) return <TadkaShell><Empty title="No receipt" body="This order is not saved here." to="/orders" action="Orders" /></TadkaShell>;
  return (
    <TadkaShell title="Order confirmation">
      <h1 className="font-tadka-display text-4xl leading-none">{order.id}</h1>
      <p className="mt-2 text-sm">{order.payStatus === "paid" ? "Payment successful" : order.payStatus === "failed" ? "Payment failed. Cart was kept." : "Payment pending. Cart stays until this is paid."} · {STAGE_LABEL[order.stage]}</p>
      <div className="mt-4 rounded-2xl bg-white p-4 text-sm">
        {order.items.map((item) => (
          <p key={`${item.productId}-${item.color}-${item.size}`} className="flex justify-between py-1">
            <span>{item.qty} × {item.name}</span>
            <span>{inr(item.price * item.qty)}</span>
          </p>
        ))}
        <p className="mt-2 flex justify-between font-medium"><span>Total</span><span>{inr(order.total)}</span></p>
      </div>
      <p className="mt-3 text-sm text-[#6b7280]">{order.address.line}, {order.address.city} {order.address.pin}</p>
      <Link to="/track/$orderId" params={{ orderId: order.id }} className="mt-4 inline-flex h-12 items-center rounded-full bg-[#172b85] px-5 text-white no-underline">Track</Link>
    </TadkaShell>
  );
}
