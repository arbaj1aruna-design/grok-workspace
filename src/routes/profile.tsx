import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Headset, Heart, MapPin, Package, Percent, RotateCcw, Settings, UserRound } from "lucide-react";
import { COUPONS, productById } from "@/lib/shop/catalog";
import { useHydrated, useShop } from "@/lib/shop/store";
import { ProductCard, PersonFace, TadkaShell } from "@/components/food/ui";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Account — Tadka" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const ready = useHydrated();
  const profile = useShop((state) => state.profile);
  const orders = useShop((state) => state.orders);
  const wishes = useShop((state) => state.favourites.length);
  const viewed = useShop((state) => state.viewed);
  const extra = useShop((state) => state.extra);
  const addresses = useShop((state) => state.addresses.length);
  const saveProfile = useShop((state) => state.saveProfile);
  const name = profile?.name?.split(" ")[0] || "Guest";
  if (!ready) return <TadkaShell><div className="tadka-skel h-40 rounded-3xl" /></TadkaShell>;

  const rows = [
    { to: "/account" as const, title: "My Profile", body: "View and edit your profile", icon: UserRound, tint: "bg-[#f3e8ff] text-[#7c3aed]" },
    { to: "/orders" as const, title: "My Orders", body: "Track, cancel and return orders", icon: Package, tint: "bg-[#fff1e6] text-[#ff7a1a]", badge: `${orders.length} Orders`, badgeClass: "bg-[#fff1e6] text-[#ff7a1a]" },
    { to: "/wishlist" as const, title: "Wishlist", body: "Your saved products", icon: Heart, tint: "bg-[#fce7f3] text-[#db2777]", badge: `${wishes} Items`, badgeClass: "bg-[#fce7f3] text-[#db2777]" },
    { to: "/addresses" as const, title: "Saved Addresses", body: "Manage your delivery addresses", icon: MapPin, tint: "bg-[#dcfce7] text-[#16a34a]" },
    { to: "/offers" as const, title: "Coupons & Offers", body: "View and apply discount coupons", icon: Percent, tint: "bg-[#f3e8ff] text-[#7c3aed]", badge: `${COUPONS.length} Available`, badgeClass: "bg-[#f3e8ff] text-[#7c3aed]" },
    { to: "/help" as const, title: "Returns & Refunds", body: "Request return or check refund status", icon: RotateCcw, tint: "bg-[#e0f2fe] text-[#0284c7]" },
    { to: "/contact" as const, title: "Customer Service", body: "Get help, chat or raise a ticket", icon: Headset, tint: "bg-[#fff1e6] text-[#ff7a1a]" },
    { to: "/account" as const, title: "App Settings", body: "Notifications, language and more", icon: Settings, tint: "bg-[#f3f4f6] text-[#6b7280]" },
  ];

  return (
    <TadkaShell>
      <section className="rounded-[1.6rem] bg-gradient-to-r from-[#fff7f0] to-[#f6edff] p-4">
        <div className="flex items-center gap-3">
          <PersonFace seed={profile?.face || `${profile?.phone || ""}-${profile?.name || "guest"}`} className="size-16" />
          <div className="min-w-0 flex-1">
            <p className="text-xl font-semibold">{name}</p>
            <p className="text-sm text-[#6b7280]">{profile?.phone || "Add your mobile"}</p>
            <span className="mt-1 inline-flex rounded-full bg-[#f3e8ff] px-2 py-0.5 text-[11px] text-[#7c3aed]">{profile ? "Silver Member" : "New"}</span>
            {profile ? (
              <span className="mt-2 flex gap-1">
                {["boy-1", "boy-2", "boy-3", "boy-4"].map((face) => (
                  <button key={face} type="button" aria-label={face} className={`rounded-full ${profile.face === face ? "ring-2 ring-[#ff7a1a]" : ""}`} onClick={() => saveProfile({ ...profile, face })}>
                    <PersonFace seed={face} className="size-8" />
                  </button>
                ))}
              </span>
            ) : null}
          </div>
          <Link to="/account" search={{ next: "" }} aria-label="Edit profile" className="grid size-9 place-items-center rounded-xl bg-white text-[#ff7a1a] no-underline shadow-sm">✎</Link>
        </div>
      </section>

      <section className="mt-3 grid grid-cols-4 rounded-3xl bg-white py-3 text-center shadow-sm">
        <Link to="/orders" className="border-r border-[#f3f4f6] no-underline">
          <Package className="mx-auto size-5 text-[#ff7a1a]" />
          <p className="mt-1 text-sm font-semibold text-[#171717]">{orders.length}</p>
          <p className="text-[10px] text-[#6b7280]">My Orders</p>
        </Link>
        <Link to="/wishlist" className="border-r border-[#f3f4f6] no-underline">
          <Heart className="mx-auto size-5 text-[#db2777]" />
          <p className="mt-1 text-sm font-semibold text-[#171717]">{wishes}</p>
          <p className="text-[10px] text-[#6b7280]">Wishlist</p>
        </Link>
        <Link to="/offers" className="border-r border-[#f3f4f6] no-underline">
          <Percent className="mx-auto size-5 text-[#7c3aed]" />
          <p className="mt-1 text-sm font-semibold text-[#171717]">{COUPONS.length}</p>
          <p className="text-[10px] text-[#6b7280]">Coupons</p>
        </Link>
        <Link to="/addresses" className="no-underline">
          <MapPin className="mx-auto size-5 text-[#16a34a]" />
          <p className="mt-1 text-sm font-semibold text-[#171717]">{addresses}</p>
          <p className="text-[10px] text-[#6b7280]">Addresses</p>
        </Link>
      </section>

      <section className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Order history</h2>
        <div className="mt-2 grid gap-2">
          {orders.length ? orders.map((order) => (
            <Link key={order.id} to="/order/$orderId" params={{ orderId: order.id }} className="rounded-2xl bg-[#f8fafc] p-3 text-sm no-underline">
              <span className="block font-medium text-[#171717]">{order.id}</span>
              <span className="text-[#6b7280]">{order.payStatus === "paid" ? "Payment successful" : order.payStatus === "failed" ? "Payment failed" : "Payment pending"} · ₹{order.total}</span>
            </Link>
          )) : <p className="text-sm text-[#6b7280]">No orders yet. The cart stays until payment succeeds.</p>}
        </div>
      </section>
      <section className="mt-3 overflow-hidden rounded-3xl bg-white shadow-sm">
        {rows.map((row) => {
          const inner = (
            <>
              <span className={`grid size-10 place-items-center rounded-full ${row.tint}`}><row.icon className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#171717]">{row.title}</span>
                <span className="block text-xs text-[#6b7280]">{row.body}</span>
              </span>
              {row.badge ? <span className={`rounded-full px-2 py-1 text-[11px] ${row.badgeClass}`}>{row.badge}</span> : null}
              <ChevronRight className="size-4 text-[#d1d5db]" />
            </>
          );
          return row.to === "/account" ? (
            <Link key={row.title} to="/account" search={{ next: "" }} className="flex items-center gap-3 border-b border-[#f3f4f6] px-4 py-3 no-underline last:border-0">{inner}</Link>
          ) : (
            <Link key={row.title} to={row.to} className="flex items-center gap-3 border-b border-[#f3f4f6] px-4 py-3 no-underline last:border-0">{inner}</Link>
          );
        })}
      </section>

      <Link to="/contact" className="mt-3 flex items-center gap-3 rounded-3xl bg-gradient-to-r from-[#f6edff] to-[#fff7f0] p-4 no-underline">
        <span className="grid size-12 place-items-center rounded-full bg-white text-[#ff7a1a]"><Headset className="size-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold text-[#5b21b6]">Need Help?</span>
          <span className="text-sm text-[#6b7280]">We're here for you 24x7</span>
        </span>
        <span className="rounded-full bg-[#ff7a1a] px-3 py-2 text-sm text-white">Chat Now</span>
      </Link>

      {viewed.length ? (
        <section className="mt-5">
          <h2 className="text-lg font-semibold">Recently viewed</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {viewed.slice(0, 4).map((id) => {
              const product = productById(id, extra);
              return product ? <ProductCard key={id} product={product} /> : null;
            })}
          </div>
        </section>
      ) : null}
    </TadkaShell>
  );
}
