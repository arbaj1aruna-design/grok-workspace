import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Heart, ShoppingBag } from "lucide-react";
import { PRODUCTS, productById } from "@/lib/shop/catalog";
import { useHydrated, useShop } from "@/lib/shop/store";
import { ProductCard, TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Tadka" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const ready = useHydrated();
  const ids = useShop((state) => state.favourites);
  const extra = useShop((state) => state.extra);
  if (!ready) return <TadkaShell><div className="tadka-skel h-40 rounded-3xl" /></TadkaShell>;
  const products = ids.map((id) => productById(id, extra)).filter((item): item is NonNullable<typeof item> => Boolean(item));
  const ideas = [...PRODUCTS, ...extra].filter((item) => !ids.includes(item.id)).slice(0, 4);

  return (
    <TadkaShell>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold text-[#171717]">
            My Wishlist <Heart className="size-7 fill-[#ff4d8d] text-[#ff4d8d]" />
          </h1>
          <p className="mt-1 text-sm text-[#6b7280]">Your saved products in one place</p>
        </div>
        <span className="flex items-center gap-1 rounded-2xl bg-white px-3 py-2 text-sm font-medium shadow-sm">
          <Bookmark className="size-4 text-[#ff4d8d]" /> {products.length} Items
        </span>
      </div>

      {products.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="mt-4 rounded-[1.6rem] bg-gradient-to-b from-[#fff7fb] to-white px-4 py-6 text-center">
          <img src="/wishlist-empty.jpg" alt="" className="mx-auto h-52 w-full max-w-sm object-contain" />
          <h2 className="mt-2 text-2xl font-bold text-[#171717]">Nothing saved yet!</h2>
          <p className="mx-auto mt-2 max-w-xs text-sm text-[#6b7280]">
            Tap the heart on any product to add it to your Wishlist.
          </p>
          <Link to="/" className="mx-auto mt-5 flex h-12 max-w-xs items-center justify-center gap-2 rounded-full bg-[#ff7a1a] font-semibold text-white no-underline">
            <ShoppingBag className="size-5" /> Explore Products
          </Link>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">You May Like These</h2>
        <Link to="/restaurants" className="text-sm text-[#ff7a1a] no-underline">See all →</Link>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {ideas.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </TadkaShell>
  );
}
