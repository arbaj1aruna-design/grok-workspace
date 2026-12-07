import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { productById } from "@/lib/shop/catalog";
import { quote, unitPrice, useHydrated, useShop } from "@/lib/shop/store";
import { Empty, TadkaShell, fieldClass, inr } from "@/components/food/ui";
import { t } from "@/lib/shop/i18n";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Tadka" }] }),
  component: CartPage,
});

function CartPage() {
  const ready = useHydrated();
  const cart = useShop((state) => state.cart);
  const later = useShop((state) => state.later);
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const settings = useShop((state) => state.settings);
  const coupon = useShop((state) => state.coupon);
  const setQty = useShop((state) => state.setQty);
  const setCoupon = useShop((state) => state.setCoupon);
  const saveForLater = useShop((state) => state.saveForLater);
  const moveToCart = useShop((state) => state.moveToCart);
  const session = useShop((state) => state.session);
  const lang = useShop((state) => state.settings.lang);
  const [code, setCode] = useState(coupon);
  const [error, setError] = useState("");
  const priced = quote(cart, extra, patches, coupon, settings);

  if (!ready && cart.length === 0) return <TadkaShell><div className="tadka-skel h-40 rounded-2xl" /></TadkaShell>;
  if (!cart.length && !later.length) return <TadkaShell><Empty title="Your cart is empty" body="Add a product to see the total here." to="/" action="Continue shopping" /></TadkaShell>;

  return (
    <TadkaShell title={t(lang, "cart")}>
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-px bg-[#f0f0f0]">
        {cart.map((line) => {
          const product = productById(line.productId, extra);
          if (!product) return null;
          const price = unitPrice(product, patches);
          return (
            <article key={line.key} className="flex gap-3 bg-white p-3">
              <img src={product.images[0]} alt="" className="size-20 object-contain" />
              <div className="min-w-0 flex-1">
                <Link to="/dish/$dishId" params={{ dishId: product.id }} className="font-medium text-[#111827] no-underline">{patches[product.id]?.name || product.title}</Link>
                <p className="text-sm text-[#6b7280]">{[line.color, line.size].filter(Boolean).join(" · ") || product.brand}</p>
                <p className="mt-1 font-semibold">{inr(price * line.qty)}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" className="h-9 rounded-full bg-[#f1f3f6] px-3" onClick={() => setQty(line.key, line.qty - 1)}>-</button>
                  <span className="grid h-9 min-w-8 place-items-center">{line.qty}</span>
                  <button type="button" className="h-9 rounded-full bg-[#f1f3f6] px-3" onClick={() => setQty(line.key, line.qty + 1)}>+</button>
                  <button type="button" className="h-9 rounded-full px-3 text-sm text-[#b45309]" onClick={() => saveForLater(line.key)}>Save for later</button>
                  <button type="button" className="h-9 rounded-full px-3 text-sm text-[#b45309]" onClick={() => setQty(line.key, 0)}>Remove</button>
                </div>
              </div>
            </article>
          );
        })}
        </div>
        {later.length ? (
          <section className="mt-6">
            <h2 className="text-lg font-semibold">Saved for later</h2>
            <div className="mt-2 grid gap-2">
              {later.map((id) => {
                const product = productById(id, extra);
                if (!product) return null;
                return (
                  <div key={id} className="flex items-center gap-3 bg-white p-3 text-sm">
                    <img src={product.images[0]} alt="" className="size-12 object-contain" />
                    <span className="min-w-0 flex-1 truncate">{product.title}</span>
                    <button type="button" className="h-9 bg-[#172b85] px-3 text-white" onClick={() => moveToCart(id)}>Move to cart</button>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
      {cart.length ? (
        <aside className="h-fit bg-white p-4 text-sm">
          <p className="border-b border-[#f0f0f0] pb-2 text-xs font-medium tracking-wide text-[#878787]">PRICE DETAILS</p>
          <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); const result = setCoupon(code); setError(result ?? ""); }}>
            <input className={fieldClass} value={code} onChange={(event) => setCode(event.target.value)} placeholder="Coupon" />
            <button type="submit" className="h-12 bg-[#111827] px-3 text-white">Apply</button>
          </form>
          {error ? <p className="mt-2 text-[#b45309]">{error}</p> : null}
          <Row label="Price" value={priced.subtotal} />
          <Row label="Discount" value={-priced.discount} />
          <Row label="Delivery" value={priced.delivery} />
          <Row label="Packaging" value={priced.packaging} />
          {priced.subtotal < (settings.minOrder || 100) ? <p className="mt-2 text-[#b45309]">Minimum order is ₹{settings.minOrder || 100}.</p> : null}
          <p className="mt-3 flex justify-between border-t border-[#f0f0f0] pt-3 text-base font-medium"><span>Total</span><span>{inr(priced.total)}</span></p>
          {priced.gifts.map((gift) => <p key={gift.title} className="mt-2 rounded-xl bg-[#f0fdf4] px-3 py-2 text-[#166534]">Free with this order: {gift.title}</p>)}
          {session ? (
            <Link to="/checkout" className="mt-4 flex h-12 items-center justify-center bg-[#fb641b] font-medium text-white no-underline">{t(lang, "place")}</Link>
          ) : (
            <Link to="/account" search={{ next: "/checkout" }} className="mt-4 flex h-12 items-center justify-center bg-[#2874f0] font-medium text-white no-underline">{t(lang, "loginOrder")}</Link>
          )}
        </aside>
      ) : null}
      </div>
    </TadkaShell>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return <p className="mt-1 flex justify-between text-[#374151]"><span>{label}</span><span>{inr(value)}</span></p>;
}
