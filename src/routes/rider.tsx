import { createFileRoute, Link } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/rider")({
  component: function Rider() {
    return (
      <TadkaShell title="Delivery status is updated from the owner desk.">
        <Link to="/owner" className="inline-flex h-12 items-center rounded-full bg-[#172b85] px-5 text-white no-underline">Owner desk</Link>
      </TadkaShell>
    );
  },
});
