import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CATEGORIES, PRODUCTS } from "@/lib/shop/catalog";
import { STAGES, useShop, type Stage } from "@/lib/shop/store";
import { STAGE_LABEL, TadkaShell, fieldClass, inr } from "@/components/food/ui";

export const Route = createFileRoute("/owner")({
  head: () => ({ meta: [{ title: "Owner — Tadka" }] }),
  component: OwnerPage,
});

const TABS = ["Dashboard", "Items", "Banners", "Offers", "Orders", "Chat", "Theme", "Settings"] as const;

function ReplyBox({ id, reply, onSend }: { id: string; reply: string; onSend: (id: string, text: string) => void }) {
  const [text, setText] = useState(reply);
  return (
    <form className="mt-3 grid gap-2" onSubmit={(event) => { event.preventDefault(); if (text.trim()) onSend(id, text.trim()); }}>
      <textarea className="min-h-20 w-full rounded-xl border border-[#e5e7eb] p-3 text-sm" placeholder="Write a reply" value={text} onChange={(event) => setText(event.target.value)} />
      <button type="submit" className="h-11 rounded-full bg-[#ff7a1a] font-semibold text-white">Send reply</button>
    </form>
  );
}

function readPics(files: FileList | null) {
  const list = Array.from(files || []).filter((file) => file.type.startsWith("image/")).slice(0, 6);
  return Promise.all(list.map((file) => new Promise<string>((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => resolve("");
    img.src = url;
  }))).then((pics) => pics.filter(Boolean));
}

function OwnerPage() {
  const messages = useShop((state) => state.messages);
  const replyMessage = useShop((state) => state.replyMessage);
  const patches = useShop((state) => state.patches);
  const patchProduct = useShop((state) => state.patchProduct);
  const extra = useShop((state) => state.extra);
  const settings = useShop((state) => state.settings);
  const setSettings = useShop((state) => state.setSettings);
  const orders = useShop((state) => state.orders);
  const setStage = useShop((state) => state.setStage);
  const addProduct = useShop((state) => state.addProduct);
  const updateProduct = useShop((state) => state.updateProduct);
  const removeProduct = useShop((state) => state.removeProduct);
  const accounts = useShop((state) => state.accounts);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Dashboard");
  const [range, setRange] = useState<"Today" | "7 Days" | "30 Days">("Today");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState({ title: "", price: "100", mrp: "120", stock: "20", category: "meals", description: "", shipping: "30–40 min", images: [] as string[], veg: true });
  const products = useMemo(() => [...extra, ...PRODUCTS].filter((item) => !patches[item.id]?.hidden), [extra, patches]);
  const shown = products.filter((item) => !query.trim() || `${item.title} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  const since = range === "Today" ? Date.now() - 86400000 : range === "7 Days" ? Date.now() - 7 * 86400000 : Date.now() - 30 * 86400000;
  const ranged = orders.filter((order) => order.createdAt >= since);
  const paid = ranged.filter((order) => order.payStatus === "paid" || (!order.payStatus && order.stage === "delivered"));
  const sales = paid.reduce((sum, order) => sum + order.total, 0);
  const customers = new Set(orders.map((order) => order.address.phone)).size;

  function note(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(""), 1800);
  }

  function saveItem() {
    if (draft.title.trim().length < 2) return;
    const images = draft.images;
    if (editing) {
      updateProduct(editing, {
        title: draft.title.trim(),
        description: draft.description,
        category: draft.category,
        price: Number(draft.price) || 0,
        mrp: Number(draft.mrp) || Number(draft.price) || 0,
        stock: Number(draft.stock) || 0,
        shipping: draft.shipping,
        images: images.length ? images : undefined,
        tags: ["food", draft.category, draft.veg ? "veg" : "non-veg"],
      });
      patchProduct(editing, { name: draft.title.trim(), price: Number(draft.price) || 0, image: images[0], images, off: false });
      note("Item updated");
    } else {
      addProduct({
        title: draft.title.trim(),
        brand: "Tadka",
        description: draft.description || "Added by the owner.",
        category: draft.category,
        price: Number(draft.price) || 0,
        mrp: Number(draft.mrp) || Number(draft.price) || 0,
        stock: Number(draft.stock) || 0,
        shipping: draft.shipping,
        images,
        tags: [draft.veg ? "veg" : "non-veg"],
      });
      note("Item saved");
    }
    setEditing("");
    setDraft({ title: "", price: "100", mrp: "120", stock: "20", category: "meals", description: "", shipping: "30–40 min", images: [], veg: true });
    setTab("Items");
  }

  return (
    <TadkaShell>
      <div className="-mx-1 rounded-[1.4rem] bg-[#f7f7f8] pb-4">
        <div className="rounded-b-[1.4rem] bg-[#ff7a1a] px-4 pt-3 pb-4 text-white">
          <p className="text-xl font-bold">{tab === "Dashboard" ? "Owner Dashboard" : tab}</p>
          <p className="text-xs text-white/80">Manage your food delivery. Numbers are from this phone only.</p>
        </div>
        <div className="flex gap-2 overflow-auto px-3 py-3">
          {TABS.map((item) => (
            <button key={item} type="button" className={`h-9 shrink-0 rounded-full px-3 text-xs font-semibold ${tab === item ? "bg-[#ff7a1a] text-white" : "bg-white text-[#374151]"}`} onClick={() => setTab(item)}>{item}</button>
          ))}
        </div>
        {toast ? <p className="mx-3 rounded-xl bg-[#111827] px-3 py-2 text-sm text-white">{toast}</p> : null}

        {tab === "Dashboard" ? (
          <div className="grid gap-3 px-3">
            <div className="grid grid-cols-3 rounded-full bg-white p-1 text-center text-xs font-semibold">
              {(["Today", "7 Days", "30 Days"] as const).map((item) => (
                <button key={item} type="button" className={`h-9 rounded-full ${range === item ? "bg-[#ff7a1a] text-white" : ""}`} onClick={() => setRange(item)}>{item}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Total Orders" value={String(ranged.length)} />
              <Stat label="Paid Sales" value={inr(sales)} />
              <Stat label="Items" value={String(products.length)} />
              <Stat label="Customers" value={String(customers)} />
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
              {[
                ["Add Item", "Items"],
                ["Add Banner", "Banners"],
                ["Offers", "Offers"],
                ["Theme", "Theme"],
              ].map(([label, next]) => (
                <button key={label} type="button" className="rounded-2xl bg-white py-3 font-semibold" onClick={() => setTab(next as (typeof TABS)[number])}>{label}</button>
              ))}
            </div>
            <div className="rounded-3xl bg-white p-3">
              <p className="font-semibold">Recent orders</p>
              {orders.length ? orders.slice(0, 8).map((order) => (
                <div key={order.id} className="mt-2 flex items-center justify-between gap-2 text-sm">
                  <span>
                    <span className="block font-medium">{order.id}</span>
                    <span className="text-xs text-[#6b7280]">{new Date(order.createdAt).toLocaleString()}</span>
                  </span>
                  <span className="font-semibold">{inr(order.total)}</span>
                  <span className="rounded-full bg-[#fff1e6] px-2 py-1 text-[11px] text-[#c2410c]">{order.payStatus || order.stage}</span>
                </div>
              )) : <p className="mt-2 text-sm text-[#6b7280]">No orders on this phone yet.</p>}
            </div>
          </div>
        ) : null}

        {tab === "Items" ? (
          <div className="grid gap-3 px-3">
            <input className={fieldClass} placeholder="Search items" value={query} onChange={(event) => setQuery(event.target.value)} />
            <form className="grid gap-2 rounded-3xl bg-white p-3" onSubmit={(event) => { event.preventDefault(); saveItem(); }}>
              <label className="grid h-28 cursor-pointer place-items-center overflow-hidden rounded-2xl bg-[#f3f4f6] text-sm">
                {draft.images[0] ? <img src={draft.images[0]} alt="" className="h-full w-full object-cover" /> : "Add photo"}
                <input type="file" accept="image/*" multiple className="hidden" onChange={(event) => { void readPics(event.target.files).then((pics) => setDraft({ ...draft, images: pics })); }} />
              </label>
              <input className={fieldClass} placeholder="Item name" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
              <select className={fieldClass} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
                {CATEGORIES.filter((item) => ["biryani", "burger", "pizza", "sweets", "meals", "combo", "rolls", "desserts", "gifts"].includes(item.slug)).map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input className={fieldClass} inputMode="numeric" placeholder="Price" value={draft.mrp} onChange={(event) => setDraft({ ...draft, mrp: event.target.value })} />
                <input className={fieldClass} inputMode="numeric" placeholder="Discount price" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
              </div>
              <textarea className="min-h-20 rounded-xl border border-[#e5e7eb] p-3 text-sm" placeholder="Description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
              <input className={fieldClass} placeholder="Delivery time" value={draft.shipping} onChange={(event) => setDraft({ ...draft, shipping: event.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={`h-11 rounded-full ${draft.veg ? "bg-[#dcfce7] text-[#166534]" : "bg-[#f3f4f6]"}`} onClick={() => setDraft({ ...draft, veg: true })}>Veg</button>
                <button type="button" className={`h-11 rounded-full ${!draft.veg ? "bg-[#ffe4e6] text-[#be123c]" : "bg-[#f3f4f6]"}`} onClick={() => setDraft({ ...draft, veg: false })}>Non-veg</button>
              </div>
              <button type="submit" className="h-12 rounded-full bg-[#ff7a1a] font-semibold text-white">{editing ? "Update item" : "Save item"}</button>
            </form>
            {shown.map((product) => (
              <div key={product.id} className="flex items-center gap-2 rounded-2xl bg-white p-3 text-sm">
                <img src={patches[product.id]?.image || product.images[0]} alt="" className="size-12 rounded-xl object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{patches[product.id]?.name || product.title}</span>
                  <span className="text-[#6b7280]">{inr(patches[product.id]?.price ?? product.price)} · {product.shipping}</span>
                </span>
                <button type="button" className="rounded-full bg-[#f3f4f6] px-3 py-1" onClick={() => patchProduct(product.id, { off: !patches[product.id]?.off })}>{patches[product.id]?.off ? "Off" : "On"}</button>
                <button type="button" className="rounded-full bg-[#fff1e6] px-3 py-1" onClick={() => {
                  setEditing(product.id);
                  setDraft({
                    title: patches[product.id]?.name || product.title,
                    price: String(patches[product.id]?.price ?? product.price),
                    mrp: String(product.mrp),
                    stock: String(patches[product.id]?.stock ?? product.stock),
                    category: product.category,
                    description: product.description,
                    shipping: product.shipping,
                    images: patches[product.id]?.images || product.images,
                    veg: !product.tags.includes("non-veg"),
                  });
                }}>Edit</button>
                <button type="button" className="rounded-full bg-[#fee2e2] px-3 py-1 text-[#b91c1c]" onClick={() => { if (window.confirm("Remove this item?")) removeProduct(product.id); }}>Delete</button>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "Banners" ? (
          <div className="grid gap-3 px-3">
            {(settings.banners || []).map((banner, index) => (
              <div key={`banner-${index}`} className="rounded-3xl bg-white p-3">
                {banner.image ? <img src={banner.image} alt="" className="h-28 w-full rounded-2xl object-cover" /> : null}
                <input className={`${fieldClass} mt-2`} value={banner.title} onChange={(event) => {
                  const banners = settings.banners.slice();
                  banners[index] = { ...banner, title: event.target.value };
                  setSettings({ banners });
                }} />
                <input className={`${fieldClass} mt-2`} value={banner.line} onChange={(event) => {
                  const banners = settings.banners.slice();
                  banners[index] = { ...banner, line: event.target.value };
                  setSettings({ banners });
                }} />
                <div className="mt-2 flex gap-2">
                  <label className="grid h-10 flex-1 cursor-pointer place-items-center rounded-full bg-[#fff1e6] text-xs font-semibold text-[#c2410c]">
                    Photo
                    <input type="file" accept="image/*" className="hidden" onChange={(event) => {
                      void readPics(event.target.files).then((pics) => {
                        if (!pics[0]) return;
                        const banners = settings.banners.slice();
                        banners[index] = { ...banner, image: pics[0] };
                        setSettings({ banners });
                      });
                    }} />
                  </label>
                  <button type="button" className="h-10 rounded-full bg-[#f3f4f6] px-3 text-xs" onClick={() => {
                    const banners = settings.banners.slice();
                    banners[index] = { ...banner, on: banner.on === false };
                    setSettings({ banners });
                  }}>{banner.on === false ? "Off" : "On"}</button>
                  <button type="button" className="h-10 rounded-full bg-[#fee2e2] px-3 text-xs text-[#b91c1c]" onClick={() => { if (window.confirm("Delete this banner?")) setSettings({ banners: settings.banners.filter((_, item) => item !== index) }); }}>Delete</button>
                </div>
              </div>
            ))}
            <button type="button" className="h-12 rounded-full bg-[#ff7a1a] font-semibold text-white" onClick={() => setSettings({ banners: [...(settings.banners || []), { title: "New offer", line: "Add a line", image: "", on: true }] })}>+ Add new banner</button>
          </div>
        ) : null}

        {tab === "Offers" ? (
          <div className="grid gap-2 px-3">
            {(settings.offers || []).map((offer, index) => (
              <div key={`offer-${index}`} className="grid gap-2 rounded-2xl bg-white p-3 text-sm">
                <input className={fieldClass} value={offer.title} onChange={(event) => { const offers = settings.offers.slice(); offers[index] = { ...offer, title: event.target.value }; setSettings({ offers }); }} />
                <div className="grid grid-cols-3 gap-2">
                  <input className={fieldClass} value={offer.code} onChange={(event) => { const offers = settings.offers.slice(); offers[index] = { ...offer, code: event.target.value.toUpperCase() }; setSettings({ offers }); }} />
                  <input className={fieldClass} inputMode="numeric" value={offer.min} onChange={(event) => { const offers = settings.offers.slice(); offers[index] = { ...offer, min: Number(event.target.value) || 0 }; setSettings({ offers }); }} />
                  <input className={fieldClass} inputMode="numeric" value={offer.amount} onChange={(event) => { const offers = settings.offers.slice(); offers[index] = { ...offer, amount: Number(event.target.value) || 0 }; setSettings({ offers }); }} />
                </div>
                <button type="button" className="h-10 rounded-full bg-[#fee2e2] text-[#b91c1c]" onClick={() => setSettings({ offers: settings.offers.filter((_, item) => item !== index) })}>Remove offer</button>
              </div>
            ))}
            <button type="button" className="h-12 rounded-full bg-[#ff7a1a] font-semibold text-white" onClick={() => setSettings({ offers: [...(settings.offers || []), { code: "NEW", title: "New offer", min: 199, kind: "flat", amount: 20 }] })}>+ Add offer</button>
          </div>
        ) : null}

        {tab === "Orders" ? (
          <div className="grid gap-2 px-3">
            {orders.length ? orders.map((order) => (
              <div key={order.id} className="rounded-2xl bg-white p-3 text-sm">
                <p className="font-medium">{order.id} · {inr(order.total)} · {order.payStatus || "saved"}</p>
                <p className="text-xs text-[#6b7280]">{order.address.name} · {order.address.phone} · {order.address.pin}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {[...STAGES, "cancelled" as Stage].map((stage) => (
                    <button key={stage} type="button" className={`h-8 rounded-full px-2 text-xs ${order.stage === stage ? "bg-[#ff7a1a] text-white" : "bg-[#f3f4f6]"}`} onClick={() => setStage(order.id, stage)}>{STAGE_LABEL[stage]}</button>
                  ))}
                </div>
              </div>
            )) : <p className="rounded-2xl bg-white p-4 text-sm text-[#6b7280]">No orders yet.</p>}
          </div>
        ) : null}

        {tab === "Chat" ? (
          <div className="grid gap-2 px-3">
            {messages.length ? messages.map((message) => (
              <article key={message.id} className="rounded-2xl bg-white p-3 text-sm">
                <p className="font-medium">{message.name}</p>
                <p className="mt-1">{message.note}</p>
                {message.reply ? <p className="mt-2 text-[#166534]">Reply: {message.reply}</p> : <ReplyBox id={message.id} reply="" onSend={replyMessage} />}
              </article>
            )) : <p className="rounded-2xl bg-white p-4 text-sm text-[#6b7280]">No customer messages yet.</p>}
          </div>
        ) : null}

        {tab === "Theme" ? (
          <div className="grid grid-cols-2 gap-3 px-3">
            <label className="rounded-2xl bg-white p-3 text-sm">Buttons
              <input type="color" className="mt-2 h-12 w-full" value={settings.accent} onChange={(event) => setSettings({ accent: event.target.value })} />
            </label>
            <label className="rounded-2xl bg-white p-3 text-sm">Background
              <input type="color" className="mt-2 h-12 w-full" value={settings.paper} onChange={(event) => setSettings({ paper: event.target.value })} />
            </label>
          </div>
        ) : null}

        {tab === "Settings" ? (
          <div className="grid gap-2 px-3 text-sm">
            <label className="rounded-2xl bg-white p-3">Delivery fee
              <input className={`${fieldClass} mt-2`} inputMode="numeric" value={settings.deliveryFee} onChange={(event) => setSettings({ deliveryFee: Number(event.target.value) || 0 })} />
            </label>
            <label className="rounded-2xl bg-white p-3">Free delivery above
              <input className={`${fieldClass} mt-2`} inputMode="numeric" value={settings.freeAbove} onChange={(event) => setSettings({ freeAbove: Number(event.target.value) || 0 })} />
            </label>
            <label className="rounded-2xl bg-white p-3">Minimum order
              <input className={`${fieldClass} mt-2`} inputMode="numeric" value={settings.minOrder || 100} onChange={(event) => setSettings({ minOrder: Number(event.target.value) || 100 })} />
            </label>
            <p className="rounded-2xl bg-white p-3">Saved accounts on this phone: {accounts.length}</p>
            <button type="button" className="h-12 rounded-full bg-[#111827] font-semibold text-white" onClick={() => {
              const blob = new Blob([JSON.stringify({ orders, extra, settings }, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "tadka-owner-export.json";
              link.click();
              URL.revokeObjectURL(url);
            }}>Download orders and items</button>
          </div>
        ) : null}
      </div>
    </TadkaShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white p-4">
      <p className="text-xs text-[#6b7280]">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
