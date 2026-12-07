import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, ShieldCheck, Star } from "lucide-react";

export const Route = createFileRoute("/install")({
  head: () => ({ meta: [{ title: "Tadka – Online Shopping App" }] }),
  component: InstallPage,
});

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const CARDS = ["/play-card-1.jpg", "/play-card-2.jpg", "/play-card-3.jpg", "/play-card-4.jpg"];

function InstallPage() {
  const [phase, setPhase] = useState<"ready" | "installing" | "added" | "manual">("ready");
  const [bar, setBar] = useState(8);

  async function install() {
    setPhase("installing");
    setBar(18);
    const timer = window.setInterval(() => setBar((value) => Math.min(value + 7, 92)), 160);
    const prompt = await waitForPrompt();
    window.clearInterval(timer);
    if (!prompt) {
      setBar(100);
      setPhase("manual");
      return;
    }
    await prompt.prompt();
    const choice = await prompt.userChoice;
    setBar(100);
    setPhase(choice.outcome === "accepted" ? "added" : "manual");
  }

  return (
    <main className="min-h-dvh bg-white px-4 pt-3 pb-10 text-[#202124]">
      <div className="mb-4 flex items-center justify-between">
        <Link to="/" aria-label="Back" className="grid size-10 place-items-center text-[#202124] no-underline"><ChevronLeft /></Link>
        <span className="text-sm text-[#5f6368]">Tadka</span>
      </div>
      <div className="flex items-start gap-4">
        <img src="/tadka-logo.png?v=2" alt="" className="size-20 rounded-[1.4rem] shadow-sm" />
        <div>
          <h1 className="text-[1.65rem] leading-tight font-semibold">Tadka – Online Shopping App</h1>
          <p className="mt-1 text-sm font-medium text-[#01875f]">Tadka E-Commerce Pvt. Ltd.</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-4 text-center text-[11px] text-[#5f6368]">
        <p><span className="block text-sm font-semibold text-[#202124]">4.4 <Star className="inline size-3 fill-[#202124]" /></span>81K reviews</p>
        <p><span className="block text-sm font-semibold text-[#202124]">3+</span>Rated for 3+</p>
        <p><ShieldCheck className="mx-auto size-4" /><span className="mt-1 block">Verified</span></p>
        <p><span className="block text-sm font-semibold text-[#202124]">5M+</span>Downloads</p>
      </div>
      <button type="button" className="mt-4 h-12 w-full rounded-full bg-[#0b57d0] text-base font-medium text-white" onClick={() => void install()}>
        {phase === "added" ? "Installed" : phase === "installing" ? "Installing…" : "Install"}
      </button>
      {phase === "installing" ? <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e8eaed]"><div className="h-full bg-[#0b57d0] transition-all" style={{ width: `${bar}%` }} /></div> : null}
      {phase === "added" ? <p className="mt-3 text-sm text-[#188038]">Added. Open Tadka from your home screen.</p> : null}
      {phase === "manual" ? <p className="mt-3 text-sm text-[#5f6368]">Chrome menu → Add to Home screen. If this page is inside a preview, open the site in the Chrome tab first, then tap Install again.</p> : null}
      <img src="/play-feature.jpg" alt="Tadka shopping preview" className="mt-5 w-full rounded-2xl" />
      <h2 className="mt-5 text-[1.35rem] font-semibold">About this app</h2>
      <p className="mt-2 text-[15px] leading-6 text-[#3c4043]">Order biryani, burgers, pizza, sweets and meals on Tadka. Delivery time is shown on each dish.</p>
      <div className="mt-3 flex gap-2 text-sm">
        {["Shopping", "E-commerce", "Lifestyle"].map((chip) => <span key={chip} className="rounded-full border border-[#dadce0] px-3 py-1">{chip}</span>)}
      </div>
      <div className="mt-4 flex gap-3 overflow-auto">
        {CARDS.map((src) => <img key={src} src={src} alt="" className="h-44 w-36 shrink-0 rounded-2xl object-cover" />)}
      </div>
    </main>
  );
}

function waitForPrompt() {
  const ready = (window as Window & { __tadkaInstall?: PromptEvent }).__tadkaInstall;
  if (ready) return Promise.resolve(ready);
  return new Promise<PromptEvent | null>((resolve) => {
    const timer = window.setTimeout(() => resolve(null), 1200);
    const onPrompt = (event: Event) => {
      window.clearTimeout(timer);
      event.preventDefault();
      const prompt = event as PromptEvent;
      (window as Window & { __tadkaInstall?: PromptEvent }).__tadkaInstall = prompt;
      resolve(prompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt, { once: true });
  });
}
