import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/play")({
  head: () => ({ meta: [{ title: "Games — Tadka" }] }),
  component: PlayPage,
});

function PlayPage() {
  return (
    <main className="fixed inset-0 z-40 bg-black">
      <Link to="/" className="absolute top-2 left-2 z-10 rounded-full bg-black/60 px-3 py-1 text-sm text-white no-underline">Back</Link>
      <iframe title="13L" src="/" className="h-full w-full border-0" />
    </main>
  );
}
