import { createFileRoute } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/help")({
  head: () => ({ meta: [{ title: "Help — Tadka" }] }),
  component: function Help() {
    const items = [
      ["Where is my order?", "Open Orders, then Track. The steps change when the owner desk updates them."],
      ["Can I cancel?", "The owner desk can mark an order cancelled before it is delivered."],
      ["Are these live marketplace prices?", "No. Prices come from this store's catalogue, including a saved product database."],
      ["Returns?", "Each product page lists its return window. Write to customer service on the home page."],
    ];
    return (
      <TadkaShell title="Help">
        <div className="grid gap-2">
          {items.map(([q, a]) => (
            <details key={q} className="rounded-2xl bg-card p-4">
              <summary className="font-medium">{q}</summary>
              <p className="mt-2 text-sm text-mist">{a}</p>
            </details>
          ))}
        </div>
      </TadkaShell>
    );
  },
});
