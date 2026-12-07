import { createFileRoute, Link } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Tadka" }] }),
  component: function Admin() {
    return (
      <TadkaShell title="The owner desk holds products, orders and replies.">
        <Link to="/owner" className="inline-flex h-12 items-center rounded-full bg-[#172b85] px-5 text-white no-underline">Open owner desk</Link>
      </TadkaShell>
    );
  },
});
