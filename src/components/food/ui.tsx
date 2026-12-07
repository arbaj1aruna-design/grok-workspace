import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, ChevronLeft, Heart, House, LayoutGrid, MapPin, Menu, Mic, Search, ShoppingBag, Sparkles, UserRound, Zap } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { CITIES, categoryBySlug, discountPercent, productById, type Product } from "@/lib/shop/catalog";
import { LANGS, t } from "@/lib/shop/i18n";
import { useShop, useHydrated, type Stage } from "@/lib/shop/store";

export function PersonFace({ seed, className }: { seed: string; className?: string }) {
  const n = [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4;
  const position = ["0% 0%", "100% 0%", "0% 100%", "100% 100%"][n];
  return <span aria-hidden className={`inline-block rounded-full bg-cover ${className || ""}`} style={{ backgroundImage: "url(/avatars.jpg)", backgroundSize: "200% 200%", backgroundPosition: position }} />;
}

export function inr(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export const fieldClass = "h-12 w-full rounded-xl border border-[#e5e7eb] bg-white px-3 text-base text-[#111827]";

export const STAGE_LABEL: Record<Stage, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const BACK_TO: Record<string, "/" | "/cart" | "/checkout" | "/orders" | "/profile"> = {
  "/addresses": "/checkout",
  "/checkout": "/cart",
  "/payment": "/checkout",
  "/account": "/cart",
  "/cart": "/",
  "/orders": "/",
  "/wishlist": "/profile",
  "/help": "/profile",
  "/contact": "/profile",
  "/offers": "/",
  "/search": "/",
  "/restaurants": "/",
  "/owner": "/",
  "/profile": "/",
};

export function TadkaShell({ children, title }: { children: ReactNode; title?: string }) {
  const city = useShop((state) => state.city);
  const setCity = useShop((state) => state.setCity);
  const profile = useShop((state) => state.profile);
  const saveProfile = useShop((state) => state.saveProfile);
  const [place, setPlace] = useState("");
  const [person, setPerson] = useState("");
  const count = useShop((state) => state.cart.reduce((sum, line) => sum + line.qty, 0));
  const notes = useShop((state) => state.notes);
  const markNotes = useShop((state) => state.markNotes);
  const accent = useShop((state) => state.settings.accent);
  const paper = useShop((state) => state.settings.paper);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const [openNotes, setOpenNotes] = useState(false);
  const [openCity, setOpenCity] = useState(false);
  const [openLang, setOpenLang] = useState(false);
  const lang = useShop((state) => state.settings.lang);
  const langSet = useShop((state) => state.settings.langSet);
  const hydrated = useHydrated();
  const setSettings = useShop((state) => state.setSettings);
  useEffect(() => {
    const open = () => setOpenLang(true);
    window.addEventListener("tadka-lang", open);
    return () => window.removeEventListener("tadka-lang", open);
  }, []);
  const wishes = useShop((state) => state.favourites.length);
  const unread = notes.filter((note) => !note.read).length;

  const home = path === "/";
  return (
    <div
      className="tadka min-h-dvh bg-[#f7f4fb] text-[#171717]"
      style={{ ["--color-ember" as string]: accent, ["--color-ember-deep" as string]: accent, ["--color-paper" as string]: paper }}
    >
      <header className={`sticky top-0 z-30 ${home ? "bg-[#fff8f4] text-[#171717]" : "bg-gradient-to-b from-[#ff8a1a] via-[#ff6a00] to-[#ff4d1a] text-white"}`}>
        <div className="mx-auto max-w-6xl px-3 pt-3 pb-3">
          <div className="flex items-center gap-2">
            {path !== "/" ? (
              <button type="button" aria-label="Back" className="grid size-9 place-items-center rounded-full bg-white/15" onClick={() => {
                const parent = BACK_TO[path] ?? "/";
                void navigate({ to: parent });
              }}>
                <ChevronLeft className="size-5" />
              </button>
            ) : (
              <button type="button" aria-label="Menu" className="grid size-9 place-items-center" onClick={() => void navigate({ to: "/restaurants" })}>
                <Menu className="size-6" />
              </button>
            )}
            <Link to="/" className="flex items-center gap-2 no-underline">
              <img src="/tadka-logo.png?v=2" alt="" className={`object-cover ${home ? "size-11 rounded-full ring-2 ring-[#ff7a1a]" : "size-10 rounded-2xl"}`} />
              <span>
                <span className={`block text-xl leading-none font-bold ${home ? "text-[#171717]" : "text-white"}`}>Tadka</span>
                <span className={`text-[11px] ${home ? "text-[#6b7280]" : "text-white/80"}`}>Online Shopping</span>
              </span>
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <Link to="/wishlist" aria-label="Wishlist" className={`relative grid size-10 place-items-center no-underline ${home ? "text-[#171717]" : "text-white"}`}>
                <Heart className="size-5" />
                {wishes > 0 ? <span className="absolute top-1 right-1 size-2 rounded-full bg-[#ff7a1a]" /> : null}
              </Link>
              <button type="button" aria-label="Notifications" className="relative grid size-10 place-items-center" onClick={() => { setOpenNotes((value) => !value); markNotes(); }}>
                <Bell className="size-5" />
                {unread > 0 ? <span className="absolute top-1 right-1 size-2 rounded-full bg-[#ff7a1a]" /> : null}
              </button>
              <Link to="/cart" aria-label="Cart" className={`relative grid size-10 place-items-center no-underline ${home ? "text-[#171717]" : "text-white"}`}>
                <ShoppingBag className="size-5" />
                {count > 0 ? <span className="absolute top-0 right-0 grid min-w-4 place-items-center rounded-full bg-[#ff7a1a] px-1 text-[10px] text-white">{count}</span> : null}
              </Link>
            </div>
          </div>
          {home ? null : (
          <form
            className="mt-3 flex h-12 items-center gap-2 rounded-full bg-white px-3 text-[#6b7280]"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const q = String(data.get("q") || "").trim();
              if (q === "111") {
                void navigate({ to: "/owner" });
                return;
              }
              if (/^55\.?$/.test(q)) {
                void navigate({ to: "/play" });
                return;
              }
              void navigate({ to: "/search", search: { q } });
            }}
          >
            <Search className="size-4 shrink-0" />
            <input name="q" placeholder="Search for products, brands and more..." className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#171717] outline-none" />
            <button type="button" aria-label="Language" className="shrink-0 rounded-full bg-[#fff1e8] px-2 py-1 text-xs font-semibold text-[#ff7a1a]" onClick={() => setOpenLang(true)}>{(LANGS.find((item) => item.id === lang)?.label) || "Language"}</button>
            <button type="submit" aria-label="Voice search" className="grid size-8 place-items-center rounded-full bg-[#ff7a1a] text-white"><Mic className="size-4" /></button>
          </form>
          )}
          {home ? null : (
          <button type="button" className="mt-3 flex items-center gap-1 text-sm" onClick={() => setOpenCity((value) => !value)}>
            <MapPin className="size-4" /> Deliver to: {city} <span className="text-xs">▾</span>
          </button>
          )}
        </div>
        {openCity ? (
          <form
            className="mx-auto grid max-w-6xl gap-2 px-3 pb-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (place.trim().length > 1) setCity(place.trim());
              if (person.trim().length > 1) saveProfile({ name: person.trim(), phone: profile?.phone || "" });
              setOpenCity(false);
            }}
          >
            <input className="h-10 rounded-full bg-white px-3 text-sm text-[#171717]" placeholder="Type your city" value={place} onChange={(event) => setPlace(event.target.value)} />
            <input className="h-10 rounded-full bg-white px-3 text-sm text-[#171717]" placeholder="Your name" value={person} onChange={(event) => setPerson(event.target.value)} />
            <button type="submit" className="h-10 rounded-full bg-white text-sm font-semibold text-[#ff7a1a]">Save city and name</button>
            <div className="flex gap-2 overflow-auto">
              {CITIES.map((item) => (
                <button key={item} type="button" className={`rounded-full px-3 py-1 text-xs ${item === city ? "bg-white text-[#5b2dff]" : "bg-white/20"}`} onClick={() => { setCity(item); setPlace(item); }}>{item}</button>
              ))}
            </div>
          </form>
        ) : null}
        {openNotes ? (
          <div className="mx-auto max-w-6xl px-3 pb-3">
            <div className="rounded-xl bg-white p-3 text-sm text-[#111827]">
              {notes.length ? notes.map((note) => <p key={note.id} className="py-1">{note.text}</p>) : <p>No notifications yet.</p>}
            </div>
          </div>
        ) : null}
      </header>
      <main className="shop-open mx-auto w-full max-w-6xl px-3 pt-2 pb-28">
        {title ? <p className="mb-3 text-sm text-[#6b7280]">{title}</p> : null}
        {children}
      </main>
      {hydrated && (!langSet || openLang) ? (
        <div className="fixed inset-0 z-[60] grid items-end bg-black/40">
          <div className="max-h-[88dvh] w-full overflow-auto rounded-t-3xl bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t(lang, "langTitle")}</h2>
              {langSet ? <button type="button" className="text-sm" onClick={() => setOpenLang(false)}>✕</button> : null}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {LANGS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`flex h-14 items-center gap-2 rounded-2xl border px-3 text-left ${lang === item.id ? "border-[#2874f0] bg-[#eff6ff]" : "border-[#e5e7eb]"}`}
                  onClick={() => {
                    setSettings({ lang: item.id, langSet: true });
                    setOpenLang(false);
                  }}
                >
                  <span className="grid size-8 place-items-center rounded-lg bg-[#e0e7ff] text-sm">{item.mark}</span>
                  {item.label}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-[#6b7280]">{t(lang, "langNote")}</p>
          </div>
        </div>
      ) : null}
      <footer className="mt-8 hidden bg-[#172337] text-white md:block">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 text-sm sm:grid-cols-4">
          <div>
            <p className="font-semibold">About Tadka</p>
            <Link to="/about" className="mt-2 block text-white/70 no-underline">About</Link>
            <Link to="/contact" className="mt-1 block text-white/70 no-underline">Contact</Link>
          </div>
          <div>
            <p className="font-semibold">Help</p>
            <Link to="/help" className="mt-2 block text-white/70 no-underline">Help</Link>
            <Link to="/orders" className="mt-1 block text-white/70 no-underline">Orders</Link>
          </div>
          <div>
            <p className="font-semibold">Policy</p>
            <Link to="/terms" className="mt-2 block text-white/70 no-underline">Terms</Link>
            <Link to="/privacy" className="mt-1 block text-white/70 no-underline">Privacy</Link>
          </div>
          <div>
            <p className="font-semibold">Shop</p>
            <p className="mt-2 text-white/70">Cart, address, login and delivery stay on this phone.</p>
          </div>
        </div>
      </footer>
      <Link to="/contact" aria-label="Customer service" className="fixed right-3 bottom-24 z-30 size-14 overflow-hidden rounded-full bg-white shadow-lg">
        <img src="/support-logo.jpg" alt="" className="size-14 object-cover" />
      </Link>
      <nav className="fixed inset-x-3 bottom-3 z-30 md:hidden">
        <div className="grid grid-cols-5 rounded-3xl bg-white px-1 py-2 shadow-lg">
          <Dock to="/" label="Home" active={path === "/"} icon={<House className="size-5" />} />
          <Dock to="/restaurants" label="Categories" active={path.startsWith("/category") || path.startsWith("/restaurants")} icon={<LayoutGrid className="size-5" />} />
          <Dock to="/offers" label="Deals" active={path.startsWith("/offers")} icon={<Sparkles className="size-5" />} />
          <Dock to="/wishlist" label="Wishlist" active={path.startsWith("/wishlist")} icon={<Heart className="size-5" />} />
          <Dock to="/profile" label="Account" active={path.startsWith("/profile") || path.startsWith("/account")} icon={<UserRound className="size-5" />} />
        </div>
      </nav>
    </div>
  );
}

function Dock({ to, label, active, icon }: { to: "/" | "/restaurants" | "/offers" | "/wishlist" | "/profile"; label: string; active: boolean; icon: ReactNode }) {
  return (
    <Link to={to} className={`grid justify-items-center gap-0.5 text-[10px] no-underline ${active ? "text-[#ff7a1a]" : "text-[#6b7280]"}`}>
      <span className={`grid size-9 place-items-center rounded-full ${active ? "bg-[#ff7a1a] text-white" : ""}`}>{icon}</span>
      {label}
    </Link>
  );
}

export function ProductCard({ product, tag }: { product: Product; tag?: string }) {
  const patch = useShop((state) => state.patches[product.id]);
  const addLine = useShop((state) => state.addLine);
  const toggle = useShop((state) => state.toggleFavourite);
  const saved = useShop((state) => state.favourites.includes(product.id));
  const inCart = useShop((state) => state.cart.some((line) => line.productId === product.id));
  const session = useShop((state) => state.session);
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  if (patch?.hidden) return null;
  const price = patch?.price ?? product.price;
  const name = patch?.name || product.title;
  const off = discountPercent(price, product.mrp);

  function add() {
    if (inCart) return;
    const result = addLine({ productId: product.id, color: "", size: "", qty: 1 });
    if (result === "ok") {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 700);
    }
  }

  function buy() {
    if (!inCart) addLine({ productId: product.id, color: "", size: "", qty: 1 });
    if (!session) void navigate({ to: "/account", search: { next: "/checkout" } });
    else void navigate({ to: "/checkout" });
  }

  return (
    <article className="relative rounded-3xl bg-white p-3 shadow-sm">
      <button type="button" aria-label="Wishlist" className="absolute top-3 right-3 z-10" onClick={() => toggle(product.id)}>
        <Heart className={`size-5 ${saved ? "fill-[#ff4d8d] text-[#ff4d8d]" : "text-[#c4b5fd]"}`} />
      </button>
      {tag ? <span className={`absolute top-3 left-3 z-10 rounded-full px-2 py-0.5 text-[10px] text-white ${tag === "Trending" ? "bg-[#ec4899]" : "bg-[#6d28d9]"}`}>{tag}</span> : null}
      <Link to="/dish/$dishId" params={{ dishId: product.id }} className="block no-underline">
        <img src={patch?.image || product.images[0]} alt="" className="mx-auto h-36 w-full rounded-2xl bg-[#f8f8fa] object-cover" loading="lazy" />
        <p className="mt-2 text-[11px] text-[#6b7280]">★ {(product.rating || 0).toFixed(1)} ({product.reviews.length}) · {product.shipping}</p>
        <p className="line-clamp-2 text-sm font-medium text-[#171717]">{name}</p>
        <p className="text-xs text-[#9ca3af]">{product.brand}</p>
      </Link>
      <p className="mt-2 text-sm">
        <span className="font-semibold">{inr(price)}</span>
        {product.mrp > price ? <span className="ml-1 text-xs text-[#9ca3af] line-through">{inr(product.mrp)}</span> : null}
        {off > 0 ? <span className="ml-1 text-xs font-medium text-[#16a34a]">{off}% OFF</span> : null}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1">
        <button type="button" className={`h-9 rounded-full text-[11px] font-semibold text-white ${added ? "bg-[#16a34a]" : "bg-[#ff7a1a]"}`} onClick={add}>{inCart || added ? "Added" : "Add to cart"}</button>
        <button type="button" className="flex h-9 items-center justify-center gap-1 rounded-full bg-[#111827] text-[11px] font-semibold text-white" onClick={buy}><Zap className="size-3" /> Buy now</button>
      </div>
    </article>
  );
}

export function Empty({ title, body, to, action }: { title: string; body: string; to: "/" | "/restaurants" | "/orders" | "/cart"; action: string }) {
  return (
    <div className="rounded-2xl bg-white p-6 text-center">
      <h1 className="font-tadka-display text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-[#6b7280]">{body}</p>
      <Link to={to} className="mt-4 inline-flex h-11 items-center rounded-full bg-[#172b85] px-5 text-sm text-white no-underline">
        {action}
      </Link>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm text-[#374151]">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function categoryName(slug: string) {
  return categoryBySlug(slug)?.name ?? slug;
}

export function liveProduct(id: string, extra: Product[]) {
  return productById(id, extra);
}
