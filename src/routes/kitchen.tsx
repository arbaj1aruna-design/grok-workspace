import { createFileRoute, Link } from "@tanstack/react-router";
import { TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/kitchen")({
  component: function Kitchen() {
    return (
      <TadkaShell title="Order updates now live on the owner desk.">
        <Link to="/owner" className="inline-flex h-12 items-center rounded-full bg-[#172b85] px-5 text-white no-underline">Owner desk</Link>
      </TadkaShell>
    );
  },
});
