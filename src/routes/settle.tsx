import { createFileRoute } from "@tanstack/react-router";
import { LatchScreen } from "@/components/latch-screen";
import { useShop } from "@/lib/shop/store";

export const Route = createFileRoute("/settle")({
  validateSearch: (search: Record<string, unknown>) => {
    const raw = typeof search.pay === "number" ? search.pay : Number(search.pay);
    return {
      order: typeof search.order === "string" ? search.order : "",
      pay: Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0,
    };
  },
  head: () => ({ meta: [{ title: "Order placed — Tadka" }] }),
  component: SettlePage,
});

function SettlePage() {
  const { pay, order } = Route.useSearch();
  const saved = useShop((state) => state.orders.find((item) => item.id === order)?.total ?? 0);
  const amount = pay || Math.round(saved);
  return <LatchScreen payAmount={amount} />;
}