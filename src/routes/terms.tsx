import { createFileRoute } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms — Tadka" }] }),
  component: function Terms() {
    return (
      <TadkaShell>
        <h1 className="font-tadka-display text-4xl leading-none">Terms</h1>
        <div className="mt-4 grid gap-3 text-sm leading-relaxed text-mist">
          <p>Tadka lets you build a cart from one kitchen at a time and place an order on this device.</p>
          <p>Cash and partner UPI are the only ways to place an order. Card, net banking, and Razorpay are shown as unavailable and never marked paid.</p>
          <p>You can cancel until the kitchen marks the order ready for pickup. After pickup, the rider desk owns the status.</p>
          <p>Sample menus are for trying the desk. They are not a claim that those kitchens are taking live orders from you.</p>
        </div>
      </TadkaShell>
    );
  },
});
