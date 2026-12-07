import { createFileRoute } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — Tadka" }, { name: "description", content: "Tadka is a shopping store. Catalogue prices stay on this device with your orders." }] }),
  component: function About() {
    return (
      <TadkaShell>
        <h1 className="font-tadka-display text-4xl leading-none">A store, not a feed of live prices.</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6b7280]">
          Tadka sells from its own catalogue: electronics, fashion, grocery, home and more. Product details and prices come from that catalogue, not a live marketplace. Orders, the wishlist and owner edits stay on this device. The owner desk is the only place that moves an order’s status.
        </p>
      </TadkaShell>
    );
  },
});
