import { createFileRoute } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy — Tadka" }] }),
  component: function Privacy() {
    return (
      <TadkaShell>
        <h1 className="font-tadka-display text-4xl leading-none">Privacy</h1>
        <div className="mt-4 grid gap-3 text-sm leading-relaxed text-mist">
          <p>Your name, phone, addresses, cart, and orders stay in this browser. Tadka does not send them to a payment company.</p>
          <p>If you allow location, the browser shares a rough point so the area label can say “Near you”. You can pick an area instead.</p>
          <p>Clearing site data removes the cart and order history on this device.</p>
        </div>
      </TadkaShell>
    );
  },
});
