import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Percent, Shield, SlidersHorizontal, Truck, X, Zap } from "lucide-react";
import { PRODUCTS, searchProducts } from "@/lib/shop/catalog";
import { useShop, useHydrated } from "@/lib/shop/store";
import { ProductCard, PersonFace, TadkaShell, fieldClass } from "@/components/food/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tadka — food delivery" },
      { name: "description", content: "Order biryani, burgers, pizza and combo meals. Delivery time is shown on each dish." },
    ],
  }),
  component: Home,
});

const LANES = [
  ["all", "All", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=200&q=70"],
  ["biryani", "Biryani", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=200&q=70"],
  ["burger", "Burgers", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=200&q=70"],
  ["pizza", "Pizza", "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=200&q=70"],
  ["combo", "Combos", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=200&q=70"],
  ["sweets", "Sweets", "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=200&q=70"],
] as const;

function InstallBanner() {
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setShow(!standalone && localStorage.getItem("tadka-installed") !== "1" && localStorage.getItem("tadka-install-hide") !== "1");
    const hide = () => {
      localStorage.setItem("tadka-installed", "1");
      setShow(false);
    };
    window.addEventListener("appinstalled", hide);
    return () => window.removeEventListener("appinstalled", hide);
  }, []);
  if (!show || closed) return null;

  return (
    <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
      <img src="/tadka-logo.png?v=2" alt="" className="size-11 rounded-xl border border-[#ffe1cc] object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-[#171717]">Install Tadka App</span>
        <span className="block text-[11px] text-[#6b7280]">A faster, smoother & better experience</span>
      </span>
      <button
        type="button"
        className="flex h-9 items-center gap-1 rounded-full bg-[#ff7a1a] px-3 text-xs font-semibold text-white"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          const prompt = (window as Window & { __tadkaInstall?: { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> } }).__tadkaInstall;
          if (!prompt) {
            void navigate({ to: "/install" });
            return;
          }
          void prompt.prompt().then(async () => {
            const choice = await prompt.userChoice;
            if (choice.outcome === "accepted") {
              localStorage.setItem("tadka-installed", "1");
              setShow(false);
            }
          });
        }}
      >
        <Download className="size-3.5" /> Install App
      </button>
      <button type="button" aria-label="Close" className="grid size-7 place-items-center text-[#9ca3af]" onClick={() => { localStorage.setItem("tadka-install-hide", "1"); setClosed(true); }}>
        <X className="size-4" />
      </button>
    </div>
  );
}

function Home() {
  const ready = useHydrated();
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const profile = useShop((state) => state.profile);
  const city = useShop((state) => state.city);
  const setCity = useShop((state) => state.setCity);
  const lang = useShop((state) => state.settings.lang);
  const orders = useShop((state) => state.orders);
  const products = useMemo(
    () => [...PRODUCTS, ...extra].filter((item) => !patches[item.id]?.hidden && !patches[item.id]?.off),
    [extra, patches],
  );
  const [lane, setLane] = useState("all");
  const [cityOpen, setCityOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [q, setQ] = useState("");
  const [left, setLeft] = useState("00 : 00 : 00");
  const drag = useRef(0);
  const navigate = useNavigate();
  const suggestions = q.trim().length > 1 ? searchProducts(q, extra).slice(0, 6) : [];
  const popular = products.filter((item) => item.tags.includes("food") && (lane === "all" || item.category === lane));
  const settings = useShop((state) => state.settings);
  const slides = (settings.banners || []).filter((banner) => banner.on !== false && banner.image).map((banner) => ({ slug: "meals" as const, kicker: "Offer", title: banner.title, line: banner.line, image: banner.image }));
  const hero = slides.length ? slides[slide % slides.length] : null;

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => value + 1), 4000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 0);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      setLeft(`${h} : ${m} : ${s}`);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!ready) {
    return (
      <TadkaShell>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="tadka-skel h-56 rounded-3xl" />)}
        </div>
      </TadkaShell>
    );
  }

  return (
    <TadkaShell>
      <InstallBanner />
      <form
        className="flex h-12 items-center gap-2 rounded-full bg-white px-3 text-[#6b7280] shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const text = String(data.get("q") || "").trim();
          if (text === "111") {
            void navigate({ to: "/owner" });
            return;
          }
          if (/^55\.?$/.test(text)) {
            void navigate({ to: "/play" });
            return;
          }
          void navigate({ to: "/search", search: { q: text } });
        }}
      >
        <span className="text-[#9ca3af]">⌕</span>
        <input name="q" placeholder="Search for products, brands and more..." className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#171717] outline-none" />
        <button type="button" className="border-l border-[#e5e7eb] pl-2 text-xs font-semibold text-[#ff7a1a]" onClick={() => window.dispatchEvent(new Event("tadka-lang"))}>{lang === "bn" ? "বাংলা" : "English"} ▾</button>
        <button type="submit" aria-label="Search" className="grid size-8 place-items-center rounded-full bg-[#ff7a1a] text-white">🎤</button>
      </form>
      <button type="button" className="mt-3 flex w-full items-center gap-2 rounded-full bg-white px-3 py-2 text-sm shadow-sm" onClick={() => setCityOpen((value) => !value)}>
        <span className="text-[#ff7a1a]">📍</span>
        <span>Deliver to: <b>{city}</b> ▾</span>
        <span className="ml-auto text-2xl" aria-hidden>🛵</span>
      </button>
      {cityOpen ? (
        <div className="mt-2 flex gap-2 overflow-auto">
          {["Tamluk", "Kolkata", "Haldia", "Contai"].map((item) => (
            <button key={item} type="button" className="rounded-full bg-white px-3 py-1 text-xs" onClick={() => { setCity(item); setCityOpen(false); }}>{item}</button>
          ))}
        </div>
      ) : null}
      <div className="relative mt-3 flex items-center gap-3 overflow-hidden rounded-[1.4rem] bg-white p-3 shadow-sm">
        <PersonFace seed={profile?.face || `${profile?.phone || ""}-${profile?.name || "guest"}`} className="size-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-[#6b7280]">Good Morning,</p>
          <p className="flex items-center gap-2 text-xl font-bold">
            {profile?.name?.split(" ")[0] || "Guest"}
            <span className="rounded-full bg-[#f3e8ff] px-2 py-0.5 text-[10px] font-semibold text-[#7c3aed]">{orders.length ? "Member" : "New"}</span>
          </p>
        </div>
        <span className="text-5xl text-[#f3e8ff]" aria-hidden>♛</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[11px]">
        {[
          [Truck, "Free Delivery", "bg-[#fff1e6] text-[#ff7a1a]"],
          [Zap, "Easy Returns", "bg-[#f3e8ff] text-[#7c3aed]"],
          [Shield, "Secure Payment", "bg-[#dcfce7] text-[#16a34a]"],
          [Percent, "Best Deals", "bg-[#fce7f3] text-[#db2777]"],
        ].map(([Icon, label, tint]) => (
          <div key={String(label)} className="rounded-2xl bg-white px-1 py-3 shadow-sm">
            <span className={`mx-auto grid size-9 place-items-center rounded-xl ${String(tint)}`}><Icon className="size-4" /></span>
            <p className="mt-1">{String(label)}</p>
          </div>
        ))}
      </div>

      {hero?.image ? (
        <Link
          to="/category/$slug"
          params={{ slug: hero.slug }}
          className="shop-open mt-4 block overflow-hidden rounded-[1.6rem] no-underline"
          onTouchStart={(event) => { drag.current = event.changedTouches[0].clientX; }}
          onTouchEnd={(event) => {
            const delta = event.changedTouches[0].clientX - drag.current;
            if (Math.abs(delta) < 40) return;
            event.preventDefault();
            setSlide((value) => value + (delta > 0 ? slides.length - 1 : 1));
          }}
        >
          <img src={hero.image} alt={hero.title} className="h-52 w-full object-cover sm:h-72" />
        </Link>
      ) : null}
      <div className="mt-2 flex justify-center gap-1">
        {slides.map((item, index) => (
          <button key={item.slug} type="button" aria-label={item.kicker} className={`h-1.5 rounded-full ${index === slide % slides.length ? "w-4 bg-[#ff7a1a]" : "w-1.5 bg-[#d6d3d1]"}`} onClick={() => setSlide(index)} />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[11px]">
        {[
          [Truck, "Free Delivery"],
          [Zap, "Easy Returns"],
          [Shield, "Secure Payment"],
          [Zap, "Best Deals"],
        ].map(([Icon, label]) => (
          <div key={String(label)} className="rounded-2xl bg-white px-1 py-3 shadow-sm">
            <Icon className="mx-auto size-5 text-[#7c3aed]" />
            <p className="mt-1">{String(label)}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Shop by Categories</h2>
        <Link to="/restaurants" className="text-sm text-[#ff7a1a] no-underline">See all →</Link>
      </div>
      <div className="mt-3 flex gap-4 overflow-auto pb-1">
        {LANES.map(([id, label, photo]) => (
          <button key={id} type="button" className="grid shrink-0 justify-items-center gap-1 text-xs" onClick={() => setLane(id)}>
            <span className={`grid size-16 place-items-center overflow-hidden rounded-full bg-white shadow-sm ${lane === id ? "ring-2 ring-[#ff7a1a]" : ""}`}>
              <img src={photo} alt="" className="size-16 object-cover" />
            </span>
            {label}
            {lane === id ? <span className="h-0.5 w-8 rounded-full bg-[#ff7a1a]" /> : <span className="h-0.5 w-8" />}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-full bg-gradient-to-r from-[#ff8a1a] to-[#ff5a1f] px-4 py-3 text-white shadow-sm">
        <p className="flex items-center gap-2 font-bold"><Zap className="size-4" /> Flash Sale</p>
        <p className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#ff7a1a]">Ends in {left}</p>
      </div>

      <div className="relative mt-4">
        <input className={`${fieldClass} pr-12`} placeholder="Search products" value={q} onChange={(event) => setQ(event.target.value)} onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          if (q.trim() === "111") {
            void navigate({ to: "/owner" });
            return;
          }
          if (/^55\.?$/.test(q.trim())) {
            void navigate({ to: "/play" });
            return;
          }
          void navigate({ to: "/search", search: { q } });
        }} />
        <SlidersHorizontal className="pointer-events-none absolute top-3 right-4 size-5 text-[#ff7a1a]" />
        {suggestions.length ? (
          <div className="absolute z-20 mt-1 w-full rounded-xl bg-white p-2 shadow-lg">
            {suggestions.map((item) => (
              <Link key={item.id} to="/dish/$dishId" params={{ dishId: item.id }} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#111827] no-underline">
                <img src={item.images[0]} alt="" className="size-10 object-contain" />
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Popular Products</h2>
        <Link to="/restaurants" className="text-sm text-[#ff7a1a] no-underline">See all →</Link>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {popular.map((item, index) => (
          <ProductCard key={item.id} product={item} tag={index % 2 ? "Trending" : "Bestseller"} />
        ))}
      </div>
    </TadkaShell>
  );
}
