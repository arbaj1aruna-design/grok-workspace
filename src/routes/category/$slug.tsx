import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { categoryBySlug, allProducts, inCategory } from "@/lib/shop/catalog";
import { useShop } from "@/lib/shop/store";
import { Empty, ProductCard, TadkaShell, fieldClass } from "@/components/food/ui";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => ({ meta: [{ title: `${categoryBySlug(params.slug)?.name ?? "Category"} — Tadka` }] }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const category = categoryBySlug(slug);
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState("featured");
  const [max, setMax] = useState("");
  const items = useMemo(() => {
    let list = allProducts(extra).filter((item) => inCategory(item, slug) && !patches[item.id]?.hidden);
    if (brand !== "all") list = list.filter((item) => item.brand === brand);
    const cap = Number(max);
    if (cap > 0) list = list.filter((item) => (patches[item.id]?.price ?? item.price) <= cap);
    if (sort === "price") list = [...list].sort((a, b) => (patches[a.id]?.price ?? a.price) - (patches[b.id]?.price ?? b.price));
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "discount") list = [...list].sort((a, b) => b.mrp / b.price - a.mrp / a.price);
    return list;
  }, [extra, patches, slug, brand, sort, max]);
  const brands = [...new Set(allProducts(extra).filter((item) => inCategory(item, slug)).map((item) => item.brand))];

  if (!category) return <TadkaShell><Empty title="No such category" body="Pick one from the home page." to="/" action="Home" /></TadkaShell>;

  return (
    <TadkaShell title={category.name}>
      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="px-4 py-5 text-white" style={{ background: category.tint }}>
          <p className="text-xs uppercase tracking-widest text-white/80">Department</p>
          <h1 className="font-tadka-display text-4xl">{category.name}</h1>
          <p className="text-sm text-white/80">{items.length} products</p>
        </div>
        <div className="grid gap-2 p-3 sm:grid-cols-3">
          <select className={fieldClass} value={brand} onChange={(event) => setBrand(event.target.value)}>
            <option value="all">All brands</option>
            {brands.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select className={fieldClass} value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="price">Price: low to high</option>
            <option value="rating">Top rated</option>
            <option value="discount">Biggest discount</option>
          </select>
          <input className={fieldClass} inputMode="numeric" placeholder="Max price" value={max} onChange={(event) => setMax(event.target.value)} />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => <ProductCard key={item.id} product={item} />)}
      </div>
    </TadkaShell>
  );
}
