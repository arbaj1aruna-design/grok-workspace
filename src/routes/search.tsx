import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { POPULAR_SEARCHES, allProducts, categoryBySlug, searchProducts } from "@/lib/shop/catalog";
import { useShop } from "@/lib/shop/store";
import { Empty, ProductCard, TadkaShell, fieldClass, inr } from "@/components/food/ui";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({ meta: [{ title: "Search — Tadka" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const extra = useShop((state) => state.extra);
  const history = useShop((state) => state.history);
  const remember = useShop((state) => state.rememberSearch);
  const [text, setText] = useState(q);
  const matches = searchProducts(q, extra);
  const suggestions = text.trim().length > 0 ? searchProducts(text, extra).slice(0, 12) : allProducts(extra).slice(0, 24);

  return (
    <TadkaShell title="Search the store catalogue">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim() === "111") {
            void navigate({ to: "/owner" });
            return;
          }
          if (/^55\.?$/.test(text.trim())) {
            void navigate({ to: "/play" });
            return;
          }
          remember(text);
          void navigate({ search: { q: text } });
        }}
      >
        <input className={fieldClass} value={text} onChange={(event) => setText(event.target.value)} placeholder="Product, brand or category" />
      </form>
      {suggestions.length ? (
        <div className="mt-2 rounded-2xl bg-white p-2">
          {suggestions.map((item) => (
            <Link key={item.id} to="/dish/$dishId" params={{ dishId: item.id }} className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm no-underline hover:bg-[#f3f4f6]">
              <img src={item.images[0]} alt="" className="size-12 object-contain" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[#111827]">{item.title}</span>
                <span className="text-[#6b7280]">{item.brand} · {categoryBySlug(item.category)?.name}</span>
              </span>
              <span className="text-[#111827]">{inr(item.price)}</span>
            </Link>
          ))}
        </div>
      ) : null}
      {!q ? (
        <div className="mt-4">
          <p className="text-sm text-[#6b7280]">Popular searches</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...history, ...POPULAR_SEARCHES].filter((item, index, list) => list.indexOf(item) === index).map((item) => (
              <button key={item} type="button" className="rounded-full bg-white px-3 py-1 text-sm" onClick={() => { setText(item); remember(item); void navigate({ search: { q: item } }); }}>
                {item}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {q && matches.length === 0 ? (
        <div className="mt-4">
          <Empty title="No matches" body="Try a brand or a shorter word. Here are popular picks." to="/" action="Home" />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {searchProducts("a", extra).slice(0, 4).map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </div>
      ) : null}
      {matches.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {matches.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      ) : null}
    </TadkaShell>
  );
}
