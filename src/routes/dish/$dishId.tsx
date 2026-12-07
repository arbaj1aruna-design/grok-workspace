import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Copy, Heart, Share2, Star, Zap } from "lucide-react";
import { allProducts, categoryBySlug, choicesFor, discountPercent, productById } from "@/lib/shop/catalog";
import { stockOf, unitPrice, useShop } from "@/lib/shop/store";
import { Empty, ProductCard, TadkaShell, inr } from "@/components/food/ui";
import { t } from "@/lib/shop/i18n";

export const Route = createFileRoute("/dish/$dishId")({
  head: () => ({ meta: [{ title: "Product — Tadka" }] }),
  component: ProductPage,
});

function colorHex(name: string) {
  const key = name.toLowerCase();
  if (key.includes("black")) return "#111827";
  if (key.includes("white")) return "#f4f4f5";
  if (key.includes("blue")) return "#2563eb";
  if (key.includes("red")) return "#ef4444";
  if (key.includes("green")) return "#16a34a";
  if (key.includes("pink")) return "#ec4899";
  if (key.includes("gold") || key.includes("yellow")) return "#f59e0b";
  if (key.includes("orange")) return "#ff5a1f";
  if (key.includes("purple")) return "#7c3aed";
  return "#d6d3d1";
}

function ProductPage() {
  const { dishId } = Route.useParams();
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const addLine = useShop((state) => state.addLine);
  const toggle = useShop((state) => state.toggleFavourite);
  const saved = useShop((state) => state.favourites.includes(dishId));
  const view = useShop((state) => state.viewProduct);
  const product = productById(dishId, extra);
  const [image, setImage] = useState(0);
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [zoom, setZoom] = useState(false);
  const [note, setNote] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewStars, setReviewStars] = useState(5);
  const [mine, setMine] = useState<{ name: string; rating: number; comment: string }[]>([]);
  const session = useShop((state) => state.session);
  const setCoupon = useShop((state) => state.setCoupon);
  const lang = useShop((state) => state.settings.lang);
  const navigate = useNavigate();

  useEffect(() => {
    if (product) view(product.id);
  }, [product, view]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`tadka.reviews.${dishId}`) || "[]");
      setMine(Array.isArray(saved) ? saved : []);
    } catch {
      setMine([]);
    }
  }, [dishId]);

  if (!product || patches[product.id]?.hidden) {
    return <TadkaShell><Empty title="Product unavailable" body="It may have been removed from this store." to="/" action="Home" /></TadkaShell>;
  }

  const price = unitPrice(product, patches);
  const off = discountPercent(price, product.mrp);
  const stock = stockOf(product, patches);
  const choices = choicesFor(product);
  const similar = allProducts(extra).filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const soldOut = patches[product.id]?.off || stock <= 0;

  function add(thenBuy: boolean) {
    if ((choices.colors.length && !color) || (choices.sizes.length && !size)) {
      setNote("Choose the options marked on this page.");
      return;
    }
    const result = addLine({ productId: product!.id, color, size, qty: 1 });
    if (result === "stock") setNote("Not enough stock.");
    else if (result === "off") setNote("This item is unavailable.");
    else if (thenBuy) {
      if (!session) void navigate({ to: "/account", search: { next: "/checkout" } });
      else void navigate({ to: "/checkout" });
    }
    else setNote("Added to cart.");
  }

  const photos = patches[product.id]?.images?.length ? patches[product.id].images as string[] : patches[product.id]?.image ? [patches[product.id].image as string, ...product.images] : product.images.length ? product.images : [];
  const reviews = [...product.reviews, ...mine];
  const average = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : 0;
  const bars = [5, 4, 3, 2, 1].map((star) => ({
    star,
    share: reviews.length ? Math.round((reviews.filter((item) => item.rating === star).length / reviews.length) * 100) : 0,
  }));
  const material = ["cotton", "silk", "leather", "steel", "plastic", "denim", "gold"].find((word) => `${product.title} ${product.description}`.toLowerCase().includes(word));
  const kind = categoryBySlug(product.category)?.name || product.category;

  return (
    <TadkaShell>
      <div className="shop-open rounded-[1.6rem] bg-white p-3">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-[#ff4d8d] px-3 py-1 text-xs font-medium text-white">Bestseller</span>
          <span className="flex gap-2">
            <button type="button" aria-label="Share" className="grid size-9 place-items-center rounded-full bg-[#f8f5ff]" onClick={() => void navigator.clipboard?.writeText(location.href)}>
              <Share2 className="size-4" />
            </button>
            <button type="button" aria-label="Wishlist" className="grid size-9 place-items-center rounded-full bg-[#fff1f5]" onClick={() => toggle(product.id)}>
              <Heart className={`size-4 ${saved ? "fill-[#ff4d8d] text-[#ff4d8d]" : "text-[#ff4d8d]"}`} />
            </button>
          </span>
        </div>
        <div className="relative mt-2">
          <button type="button" className="aspect-square w-full overflow-hidden" onClick={() => setZoom((value) => !value)}>
            <img src={photos[image] || photos[0]} alt="" className={`h-full w-full object-contain transition ${zoom ? "scale-150" : ""}`} />
          </button>
          {photos.length > 1 ? (
            <>
              <button type="button" aria-label="Previous" className="absolute top-1/2 left-0 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white shadow" onClick={() => setImage((value) => (value - 1 + photos.length) % photos.length)}><ChevronLeft className="size-4" /></button>
              <button type="button" aria-label="Next" className="absolute top-1/2 right-0 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white shadow" onClick={() => setImage((value) => (value + 1) % photos.length)}><ChevronRight className="size-4" /></button>
            </>
          ) : null}
        </div>
        <div className="mt-3 flex gap-2 overflow-auto">
          {photos.map((src, index) => (
            <button key={src} type="button" className={`size-16 shrink-0 overflow-hidden rounded-2xl bg-[#f8f8fa] ${index === image ? "ring-2 ring-[#ff7a1a]" : ""}`} onClick={() => setImage(index)}>
              <img src={src} alt="" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-[#6b7280]">{product.brand}</p>
        <h1 className="text-2xl font-bold leading-tight">{patches[product.id]?.name || product.title}</h1>
        <p className="mt-1 text-sm text-[#6b7280]">{product.description}</p>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-white"><Star className="mr-1 inline size-3 fill-white" />{product.rating || "New"}</span>
          <span className="text-[#6b7280]">({product.reviews.length} reviews)</span>
          <span className="text-[#ff7a1a]">{stock} in stock</span>
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-2xl font-bold">{inr(price)}</span>
          {off > 0 ? <span className="text-[#9ca3af] line-through">{inr(product.mrp)}</span> : null}
          {off > 0 ? <span className="font-semibold text-[#16a34a]">{off}% OFF</span> : null}
          <span className="ml-auto rounded-full bg-[#fce7f3] px-3 py-1 text-xs text-[#db2777]">Free delivery above ₹499</span>
        </p>
        <button type="button" className="mt-3 flex w-full items-center justify-between rounded-2xl bg-[#fff7f0] px-3 py-3 text-left" onClick={() => { setCoupon("SAVE10"); void navigator.clipboard?.writeText("SAVE10"); setNote("SAVE10 copied. It applies in the cart above ₹499."); }}>
          <span><span className="block font-semibold text-[#ff7a1a]">Extra 10% Off</span><span className="text-xs text-[#6b7280]">Use Code: SAVE10</span></span>
          <span className="flex items-center gap-1 rounded-full border border-[#ff7a1a] px-3 py-1 text-sm text-[#ff7a1a]"><Copy className="size-3.5" /> Copy</span>
        </button>
        <div className="mt-4 flex items-center justify-between">
          <h2 className="font-semibold">Available Offers</h2>
          <Link to="/offers" className="text-sm text-[#ff7a1a] no-underline">See all offers</Link>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
          <Link to="/offers" className="rounded-2xl bg-[#fce7f3] p-2 text-[#9d174d] no-underline">Free Delivery Above ₹299</Link>
          <Link to="/offers" className="rounded-2xl bg-[#f3e8ff] p-2 text-[#6b21a8] no-underline">₹100 Off Above ₹799</Link>
          <Link to="/offers" className="rounded-2xl bg-[#dcfce7] p-2 text-[#166534] no-underline">10% Off Use: SAVE10</Link>
        </div>
        {choices.colors.length ? (
          <div className="mt-4">
            <p className="text-sm font-medium">Colour</p>
            <div className="mt-2 flex gap-2">{choices.colors.map((item) => <button key={item} type="button" aria-label={item} className={`size-8 rounded-full border-2 ${color === item ? "border-[#ff7a1a]" : "border-white"}`} style={{ background: colorHex(item) }} onClick={() => setColor(item)} />)}</div>
          </div>
        ) : null}
        {choices.sizes.length ? (
          <div className="mt-4">
            <p className="text-sm font-medium">Size</p>
            <div className="mt-2 flex gap-2">{choices.sizes.map((item) => <button key={item} type="button" className={`grid size-10 place-items-center rounded-full text-sm ${size === item ? "bg-[#ff7a1a] text-white" : "bg-[#f8f8fa]"}`} onClick={() => setSize(item)}>{item}</button>)}</div>
          </div>
        ) : null}
        <h2 className="mt-5 font-semibold">Product Highlights</h2>
        <div className="mt-2 grid grid-cols-4 gap-2 text-center text-[11px]">
          {[
            ["Brand", product.brand || "Tadka"],
            ["Material", material ? material[0].toUpperCase() + material.slice(1) : "Not listed"],
            ["Type", kind],
            ["Color", color || (choices.colors[0] ? "Choose" : "Not listed")],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-[#fff7f0] px-1 py-3">
              <p className="font-medium text-[#171717]">{value}</p>
              <p className="text-[#9ca3af]">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-2xl bg-[#fff7f0] px-3 py-2 text-xs text-[#6b7280]">{product.shipping} · {product.returns} · {product.warranty}</p>
        {note ? <p className="mt-3 text-sm">{note}</p> : null}
      </div>
      <div className="fixed inset-x-3 bottom-20 z-20 flex gap-2 md:static md:mt-4">
        <button type="button" disabled={soldOut} className="h-12 flex-1 rounded-full border-2 border-[#ff7a1a] font-medium text-[#ff7a1a] disabled:opacity-40" onClick={() => add(false)}>{t(lang, "add")}</button>
        <button type="button" disabled={soldOut} className="flex h-12 flex-1 items-center justify-center gap-1 rounded-full bg-[#ff7a1a] font-medium text-white disabled:opacity-40" onClick={() => add(true)}><Zap className="size-4" />{t(lang, "buy")}</button>
      </div>
      <section className="mt-4 rounded-3xl bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Ratings & Reviews</h2>
        </div>
        {reviews.length ? (
          <div className="mt-3 flex gap-3">
            <div>
              <p className="text-3xl font-bold">{average.toFixed(1)}</p>
              <p className="text-xs text-[#6b7280]">({reviews.length} reviews)</p>
            </div>
            <div className="min-w-0 flex-1 text-xs">
              {bars.map((bar) => (
                <p key={bar.star} className="flex items-center gap-2">
                  <span>{bar.star}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#f3f4f6]"><i className="block h-full bg-[#ff7a1a]" style={{ width: `${bar.share}%` }} /></span>
                  <span className="w-8 text-right">{bar.share}%</span>
                </p>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#6b7280]">No reviews stored for this item yet. Be the first to review this product.</p>
        )}
        <button type="button" className="mt-3 h-10 rounded-full border border-[#ff7a1a] px-4 text-sm font-semibold text-[#ff7a1a]" onClick={() => setReviewOpen((value) => !value)}>Write a Review</button>
        {reviewOpen ? (
          <form
            className="mt-3 grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (reviewText.trim().length < 4) {
                setNote("Write a short review.");
                return;
              }
              const next = [{ name: useShop.getState().profile?.name || "You", rating: reviewStars, comment: reviewText.trim() }, ...mine];
              setMine(next);
              localStorage.setItem(`tadka.reviews.${product.id}`, JSON.stringify(next));
              setReviewText("");
              setReviewOpen(false);
              setNote("Review saved on this phone.");
            }}
          >
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" className={star <= reviewStars ? "text-[#ff7a1a]" : "text-[#d1d5db]"} onClick={() => setReviewStars(star)}><Star className="size-5" /></button>
              ))}
            </div>
            <textarea className="h-20 rounded-xl border border-[#e5e7eb] p-2 text-sm" placeholder="Your review" value={reviewText} onChange={(event) => setReviewText(event.target.value)} />
            <button type="submit" className="h-10 rounded-full bg-[#ff7a1a] text-sm text-white">Save review</button>
          </form>
        ) : null}
        <div className="mt-3 grid gap-2">
          {reviews.map((review) => (
            <article key={`${review.name}-${review.comment}`} className="text-sm">
              <p className="font-medium">{review.name} · {review.rating}/5</p>
              <p className="text-[#374151]">{review.comment}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Similar Products</h2>
          <Link to="/category/$slug" params={{ slug: product.category }} className="text-sm text-[#ff7a1a] no-underline">View all</Link>
        </div>
        <div className="mt-3 flex gap-3 overflow-auto">
          {similar.map((item) => (
            <div key={item.id} className="w-44 shrink-0"><ProductCard product={item} /></div>
          ))}
        </div>
      </section>
    </TadkaShell>
  );
}
