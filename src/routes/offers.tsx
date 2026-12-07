import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Percent, ShoppingBag, Ticket, Truck, Wallet } from "lucide-react";
import { COUPONS, type Coupon } from "@/lib/shop/catalog";
import { useShop } from "@/lib/shop/store";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/offers")({
  head: () => ({ meta: [{ title: "Deals & Coupons — Tadka" }] }),
  component: OffersPage,
});

const LOOK: Record<string, { stub: string; wash: string; ink: string }> = {
  SAVE10: { stub: "bg-gradient-to-br from-[#ff9a3c] to-[#ff6a00]", wash: "bg-[#fff7f0]", ink: "text-[#ff6a00]" },
  FLAT100: { stub: "bg-gradient-to-br from-[#c026d3] to-[#7c3aed]", wash: "bg-[#faf5ff]", ink: "text-[#7c3aed]" },
  TIFFIN: { stub: "bg-gradient-to-br from-[#0284c7] to-[#0369a1]", wash: "bg-[#f0f9ff]", ink: "text-[#0369a1]" },
  BUDS: { stub: "bg-gradient-to-br from-[#111827] to-[#374151]", wash: "bg-[#f8fafc]", ink: "text-[#111827]" },
  COOKER: { stub: "bg-gradient-to-br from-[#ea580c] to-[#c2410c]", wash: "bg-[#fff7ed]", ink: "text-[#c2410c]" },
  FLAT50: { stub: "bg-gradient-to-br from-[#f59e0b] to-[#d97706]", wash: "bg-[#fffbeb]", ink: "text-[#b45309]" },
};

const TABS = ["All Coupons", "Offers for You", "Bank Offers", "Special Deals"] as const;

function OffersPage() {
  const setCoupon = useShop((state) => state.setCoupon);
  const coupon = useShop((state) => state.coupon);
  const [tab, setTab] = useState<(typeof TABS)[number]>("All Coupons");
  const [copied, setCopied] = useState("");
  const [terms, setTerms] = useState(false);
  const list = COUPONS.filter((item) => {
    if (tab === "Offers for You") return item.kind === "percent";
    if (tab === "Special Deals") return item.kind !== "percent";
    return true;
  });

  function useCode(code: string) {
    setCoupon(code);
    void navigator.clipboard?.writeText(code);
    setCopied(code);
  }

  return (
    <TadkaShell>
      <div className="flex items-center justify-between gap-3 rounded-[1.4rem] bg-gradient-to-r from-[#fff7f0] to-[#f6edff] p-4">
        <div>
          <h1 className="text-3xl font-bold">Deals & <span className="text-[#ff7a1a]">Coupons</span></h1>
          <p className="mt-1 text-sm text-[#6b7280]">Save more on your favourite shopping!</p>
        </div>
        <span className="grid size-20 place-items-center rounded-3xl bg-[#ff7a1a] text-3xl font-bold text-white">%</span>
      </div>

      <div className="mt-4 flex gap-2 overflow-auto">
        {TABS.map((item) => (
          <button key={item} type="button" className={`h-10 shrink-0 rounded-full px-4 text-sm ${tab === item ? "bg-[#ff7a1a] text-white" : "bg-white"}`} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="font-semibold">Available Coupons</h2>
        <button type="button" className="text-sm font-medium text-[#ff7a1a]" onClick={() => setTerms((value) => !value)}>View T&C</button>
      </div>
      {terms ? <p className="mt-2 text-xs text-[#6b7280]">One code at a time. It applies in the cart when the order is above that code's minimum. Bank offers are not stored for this shop.</p> : null}

      <div className="mt-3 grid gap-3">
        {tab === "Bank Offers" ? <p className="rounded-2xl bg-white p-4 text-sm text-[#6b7280]">No bank offer is stored for this shop.</p> : null}
        {list.map((item) => <TicketCard key={item.code} item={item} active={coupon === item.code} copied={copied === item.code} onUse={() => useCode(item.code)} />)}
      </div>

      <div className="mt-4 rounded-3xl bg-gradient-to-r from-[#6d28d9] to-[#7c3aed] p-4 text-white">
        <p className="text-xl font-bold">Super <span className="text-[#fde047]">Savings</span> everyday!</p>
        <p className="mt-2 text-sm">Exclusive offers · Extra discounts · Free delivery</p>
      </div>

      <section className="mt-4 rounded-3xl bg-[#f8f5ff] p-4">
        <h2 className="font-semibold">How to Use Coupon?</h2>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[11px] text-[#6b7280]">
          {[
            [ShoppingBag, "Add items to cart"],
            [Ticket, "Apply coupon code"],
            [Percent, "Get instant discount"],
            [Wallet, "Place your order"],
          ].map(([Icon, label]) => (
            <div key={String(label)}>
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-white text-[#ff7a1a]"><Icon className="size-5" /></span>
              <p className="mt-1">{String(label)}</p>
            </div>
          ))}
        </div>
      </section>
    </TadkaShell>
  );
}

function TicketCard({ item, active, copied, onUse }: { item: Coupon; active: boolean; copied: boolean; onUse: () => void }) {
  const look = LOOK[item.code] ?? LOOK.SAVE10;
  const headline = item.kind === "percent" ? `Get ${item.amount}% OFF` : item.kind === "flat" ? `Get ₹${item.amount} OFF` : item.kind === "gift" ? item.title : "Free Delivery";
  return (
    <article className={`flex overflow-hidden rounded-3xl ${look.wash} ${active ? "ring-2 ring-[#ff7a1a]" : ""}`}>
      <div className={`grid w-28 shrink-0 place-items-center text-center text-white ${look.stub}`}>
        <span>
          {item.kind === "ship" ? <Truck className="mx-auto size-5" /> : <Percent className="mx-auto size-5" />}
          <span className="mt-1 block text-sm font-bold">{item.code}</span>
        </span>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 p-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{headline}</p>
          <p className="text-xs text-[#6b7280]">on orders above ₹{item.min}</p>
          <p className={`mt-1 text-xs ${look.ink}`}>Use Code: {item.code}</p>
        </div>
        <button type="button" className={`flex h-9 items-center gap-1 rounded-full border px-3 text-sm ${look.ink}`} onClick={onUse}>
          <Copy className="size-3.5" /> {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </article>
  );
}
