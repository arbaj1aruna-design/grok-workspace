import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { CATEGORIES, PRODUCTS, inCategory } from "@/lib/shop/catalog";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/restaurants/")({
  head: () => ({ meta: [{ title: "Shop by Category — Tadka" }] }),
  component: CategoriesPage,
});

const BIG = [
  { slug: "biryani", name: "Biryani", line: "Chicken, veg and mutton", wash: "#fff4e8" },
  { slug: "burger", name: "Burgers", line: "Burgers, fries and rolls", wash: "#fde8f3" },
  { slug: "pizza", name: "Pizza", line: "Oven pizzas and meals", wash: "#e8f4ff" },
  { slug: "sweets", name: "Sweets", line: "Rosogolla, sandesh, boxes", wash: "#fff6d8" },
  { slug: "meals", name: "Meals", line: "Thali, fish, rice", wash: "#efe8ff" },
  { slug: "combo", name: "Combos", line: "Meals for one or two", wash: "#e7fbf6" },
  { slug: "rolls", name: "Rolls", line: "Kathi rolls and momos", wash: "#fff0ea" },
  { slug: "desserts", name: "Desserts", line: "Shakes, ice cream, cake", wash: "#ffe8f4" },
] as const;

function picture(slug: string) {
  return PRODUCTS.find((item) => item.category === slug || inCategory(item, slug))?.images[0];
}

function CategoriesPage() {
  const used = new Set<string>(BIG.map((item) => item.slug));
  const rest = CATEGORIES.filter((item) => !used.has(item.slug) && ["gifts"].includes(item.slug));
  return (
    <TadkaShell>
      <div className="overflow-hidden rounded-[1.6rem] bg-gradient-to-r from-[#fff4e8] to-[#ffe8d2] p-5">
        <p className="w-fit rounded-full border border-[#171717] px-3 py-1 text-xs">Shop by Category</p>
        <h1 className="mt-3 max-w-[14rem] text-3xl font-bold leading-none text-[#171717]">Everything You Need <span className="text-[#ff7a1a]">in One Place</span></h1>
        <p className="mt-2 text-sm text-[#6b7280]">Biryani · Pizza · Sweets · Meals</p>
        <Link to="/category/$slug" params={{ slug: "biryani" }} className="mt-4 inline-flex h-11 items-center rounded-full bg-[#ff7a1a] px-4 text-sm font-medium text-white no-underline">Explore Now →</Link>
        <div className="mt-4 flex justify-end gap-2">
          {["biryani", "pizza", "sweets"].map((slug) => (
            <img key={slug} src={picture(slug)} alt="" className="size-16 rounded-2xl bg-white object-contain p-1" />
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Shop by Category</h2>
        <span className="text-sm font-medium text-[#ff7a1a]">View all</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {BIG.map((item) => (
          <Link key={item.slug} to="/category/$slug" params={{ slug: item.slug }} className="relative flex min-h-28 items-center gap-2 overflow-hidden rounded-3xl p-3 no-underline" style={{ background: item.wash }}>
            <img src={picture(item.slug)} alt="" className="size-16 shrink-0 rounded-2xl bg-white/70 object-contain" />
            <span className="min-w-0 pr-6">
              <span className="block text-sm font-bold leading-tight text-[#171717]">{item.name}</span>
              <span className="mt-1 block text-[11px] text-[#6b7280]">{item.line}</span>
            </span>
            <ChevronRight className="absolute right-2 bottom-3 size-5 rounded-full bg-[#ff7a1a] p-0.5 text-white" />
          </Link>
        ))}
      </div>

      <h2 className="mt-6 text-lg font-bold">More to shop</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {rest.map((item) => (
          <Link key={item.slug} to="/category/$slug" params={{ slug: item.slug }} className="overflow-hidden rounded-3xl bg-white no-underline shadow-sm">
            <span className="grid h-24 place-items-center" style={{ background: `${item.tint}22` }}>
              <img src={picture(item.slug)} alt="" className="size-16 object-contain" />
            </span>
            <span className="flex items-center justify-between px-3 py-2 text-sm font-medium text-[#171717]">
              {item.name}
              <ChevronRight className="size-4 text-[#ff7a1a]" />
            </span>
          </Link>
        ))}
      </div>
    </TadkaShell>
  );
}
