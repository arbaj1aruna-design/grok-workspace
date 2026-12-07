import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { CreditCard, Landmark, Lock, Package, ShieldCheck, Smartphone, Wallet } from "lucide-react";
import { productById } from "@/lib/shop/catalog";
import { quote, useShop } from "@/lib/shop/store";
import { TadkaShell, inr } from "@/components/food/ui";
import { LatchScreen } from "@/components/latch-screen";

export const Route = createFileRoute("/payment")({
  head: () => ({ meta: [{ title: "Payment — Tadka" }] }),
  component: PaymentPage,
});

const METHODS = [
  { id: "upi", title: "Pay via UPI", body: "Pay instantly using any UPI app.", icon: Smartphone, tint: "bg-[#f3e8ff] text-[#7c3aed]" },
  { id: "card", title: "Debit / Credit Card", body: "Opens the same bill page. The order stays pending until payment succeeds.", icon: CreditCard, tint: "bg-[#e0f2fe] text-[#0284c7]" },
  { id: "bank", title: "Net Banking", body: "Opens the same bill page. The order stays pending until payment succeeds.", icon: Landmark, tint: "bg-[#fce7f3] text-[#db2777]" },
  { id: "wallet", title: "Wallets", body: "PhonePe, Paytm and other apps open from the bill page.", icon: Wallet, tint: "bg-[#dcfce7] text-[#16a34a]" },
] as const;

function PaymentPage() {
  const cart = useShop((state) => state.cart);
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const coupon = useShop((state) => state.coupon);
  const settings = useShop((state) => state.settings);
  const placeOrder = useShop((state) => state.placeOrder);
  const completePayment = useShop((state) => state.completePayment);
  const priced = quote(cart, extra, patches, coupon, settings);
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("upi");
  const [paying, setPaying] = useState(0);
  const [orderId, setOrderId] = useState("");
  const [open, setOpen] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  if (paying > 0) return <LatchScreen payAmount={paying} onPaid={() => { if (orderId) completePayment(orderId); void navigate({ to: "/order/$orderId", params: { orderId } }); }} />;

  return (
    <TadkaShell>
      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="grid size-10 place-items-center rounded-2xl bg-[#fff1e6] text-[#ff7a1a]"><Package className="size-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Order Summary</p>
            <p className="text-xs text-[#6b7280]">{count} Item{count === 1 ? "" : "s"}</p>
          </div>
          <button type="button" className="text-sm font-medium text-[#ff7a1a]" onClick={() => setOpen((value) => !value)}>{open ? "Hide" : "View Details"}</button>
        </div>
        {open ? (
          <div className="mt-3 grid gap-3 border-t border-dashed border-[#e5e7eb] pt-3">
            {cart.map((line) => {
              const product = productById(line.productId, extra);
              if (!product) return null;
              return (
                <div key={`${line.productId}-${line.color}-${line.size}`} className="flex items-center gap-3">
                  <img src={product.images[0]} alt="" className="size-12 object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{patches[product.id]?.name || product.title}</p>
                    <p className="text-xs text-[#6b7280]">Qty: {line.qty}</p>
                  </div>
                  <p className="text-sm font-semibold">{inr((patches[product.id]?.price ?? product.price) * line.qty)}</p>
                </div>
              );
            })}
          </div>
        ) : null}
        <div className="mt-3 flex items-center justify-between border-t border-[#f3f4f6] pt-3">
          <p className="font-semibold">Order Total</p>
          <p className="text-lg font-bold text-[#ff7a1a]">{inr(priced.total)}</p>
        </div>
        <Link to="/cart" className="mt-2 inline-block text-xs text-[#6b7280]">View cart</Link>
      </section>

      <h2 className="mt-5 flex items-center gap-2 text-lg font-bold"><CreditCard className="size-5 text-[#ff7a1a]" /> Choose a Payment Method</h2>
      <div className="mt-3 grid gap-2">
        {METHODS.map((item) => {
          const on = method === item.id;
          return (
            <button key={item.id} type="button" className={`flex items-center gap-3 rounded-3xl bg-white p-3 text-left ${on ? "ring-2 ring-[#ff7a1a]" : ""}`} onClick={() => setMethod(item.id)}>
              <span className={`grid size-11 place-items-center rounded-2xl ${item.tint}`}><item.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{item.title}</span>
                <span className="block text-xs text-[#6b7280]">{item.body}</span>
              </span>
              <span className={`grid size-5 place-items-center rounded-full border-2 ${on ? "border-[#ff7a1a]" : "border-[#d1d5db]"}`}>{on ? <span className="size-2.5 rounded-full bg-[#ff7a1a]" /> : null}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#ecfdf3] p-3 text-sm">
        <ShieldCheck className="size-5 shrink-0 text-[#16a34a]" />
        <p><span className="font-semibold text-[#166534]">Secure checkout</span><span className="block text-[#6b7280]">The order stays pending and the cart is kept until this payment of {inr(priced.total)} succeeds. Minimum order is ₹{settings.minOrder || 100}.</span></p>
      </div>
      {error ? <p className="mt-3 text-sm text-[#b45309]">{error}</p> : null}
      <button
        type="button"
        className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#ff7a1a] text-base font-semibold text-white"
        onClick={() => {
          if (priced.subtotal < (settings.minOrder || 100)) {
            setError(`Minimum order is ₹${settings.minOrder || 100}.`);
            return;
          }
          const result = placeOrder("upi");
          if (typeof result === "string") {
            setError(result);
            return;
          }
          setOrderId(result.id);
          sessionStorage.setItem("tadka.pay", String(Math.round(result.total)));
          setPaying(Math.round(result.total));
        }}
      >
        <Lock className="size-4" /> Place Order ({inr(priced.total)})
      </button>
    </TadkaShell>
  );
}
