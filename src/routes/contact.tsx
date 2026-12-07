import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Headset, Package, RotateCcw, Send } from "lucide-react";
import { STAGE_LABEL, TadkaShell } from "@/components/food/ui";
import { useShop } from "@/lib/shop/store";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Live chat — Tadka" }] }),
  component: ChatPage,
});

function timeOf(stamp: number) {
  return new Date(stamp).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function ChatPage() {
  const profile = useShop((state) => state.profile);
  const orders = useShop((state) => state.orders);
  const messages = useShop((state) => state.messages);
  const send = useShop((state) => state.sendMessage);
  const [text, setText] = useState("");
  const name = profile?.name?.split(" ")[0] || "there";
  const latest = orders[0];

  return (
    <TadkaShell>
      <section className="rounded-3xl bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">Live Chat Support</h1>
            <p className="mt-1 text-sm text-[#6b7280]">Hello {name}. Write here and the owner can reply on this phone.</p>
          </div>
          <img src="/support-hero.jpg" alt="" className="size-16 rounded-full object-cover" />
        </div>
      </section>
      <div className="mt-3 grid gap-3">
        <div className="flex gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ff7a1a] text-white"><Headset className="size-4" /></span>
          <div className="rounded-2xl bg-white px-3 py-2 text-sm">
            <p className="font-semibold">Tadka Support</p>
            <p>Hello {name}! Welcome to Tadka. How can we help you today?</p>
          </div>
        </div>
        {messages.map((message) => (
          <div key={message.id} className="grid gap-2">
            <div className="ml-10 rounded-2xl bg-[#ff7a1a] px-3 py-2 text-sm text-white">
              <p>{message.note}</p>
              <p className="text-right text-[10px] text-white/80">{timeOf(message.createdAt)}</p>
            </div>
            {message.reply ? (
              <div className="flex gap-2">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ff7a1a] text-white"><Headset className="size-4" /></span>
                <div className="rounded-2xl bg-white px-3 py-2 text-sm">
                  <p className="font-semibold">Tadka Support</p>
                  <p>{message.reply}</p>
                </div>
              </div>
            ) : null}
          </div>
        ))}
        {latest ? (
          <p className="rounded-2xl bg-[#fff7f0] p-3 text-sm">Latest order {latest.id} is {STAGE_LABEL[latest.stage]}. Total is saved on this phone.</p>
        ) : null}
      </div>
      <div className="mt-3 flex gap-2 overflow-auto text-sm">
        <Link to="/orders" className="flex items-center gap-1 rounded-full bg-white px-3 py-2 text-[#ff7a1a] no-underline"><Package className="size-4" /> Track Order</Link>
        <Link to="/help" className="flex items-center gap-1 rounded-full bg-white px-3 py-2 text-[#ff7a1a] no-underline"><RotateCcw className="size-4" /> Return</Link>
      </div>
      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim().length < 2) return;
          send(profile?.name || "Guest", text.trim());
          setText("");
        }}
      >
        <input className="h-12 min-w-0 flex-1 rounded-full border border-[#e5e7eb] bg-white px-4" placeholder="Type your message..." value={text} onChange={(event) => setText(event.target.value)} />
        <button type="submit" aria-label="Send" className="grid size-12 place-items-center rounded-full bg-[#ff7a1a] text-white"><Send className="size-4" /></button>
      </form>
    </TadkaShell>
  );
}
