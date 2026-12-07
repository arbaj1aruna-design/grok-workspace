import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { quote, useHydrated, useShop } from "@/lib/shop/store";
import { Empty, Field, TadkaShell, fieldClass, inr } from "@/components/food/ui";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Tadka" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const ready = useHydrated();
  const cart = useShop((state) => state.cart);
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const settings = useShop((state) => state.settings);
  const coupon = useShop((state) => state.coupon);
  const addresses = useShop((state) => state.addresses);
  const addressId = useShop((state) => state.addressId);
  const selectAddress = useShop((state) => state.selectAddress);
  const saveAddress = useShop((state) => state.saveAddress);
  const profile = useShop((state) => state.profile);
  const saveProfile = useShop((state) => state.saveProfile);
  const session = useShop((state) => state.session);
  const priced = quote(cart, extra, patches, coupon, settings);
  const [form, setForm] = useState({
    name: profile?.name ?? "",
    phone: profile?.phone ?? "",
    line: "",
    area: "",
    city: "",
    state: "",
    pin: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!ready) return <TadkaShell><div className="tadka-skel h-40 rounded-2xl" /></TadkaShell>;
  if (!session) return <TadkaShell><Empty title="Login first" body="A mobile number and password are saved on this device, then you can order." to="/" action="Home" /><a href="/account?next=/checkout" className="mt-3 inline-flex h-12 items-center rounded-full bg-[#2874f0] px-5 text-white no-underline">Login</a></TadkaShell>;
  if (!cart.length) return <TadkaShell><Empty title="Nothing to check out" body="Your cart is empty." to="/" action="Shop" /></TadkaShell>;

  const selected = addresses.find((item) => item.id === addressId) ?? null;

  function continueWith(address: { name: string; phone: string }) {
    saveProfile({ name: address.name, phone: address.phone });
    void navigate({ to: "/payment" });
  }

  return (
    <TadkaShell title="Delivery details">
      {addresses.length ? (
        <div className="grid gap-2">
          {addresses.map((address) => (
            <button key={address.id} type="button" className={`rounded-2xl bg-white p-3 text-left text-sm ${addressId === address.id ? "ring-2 ring-[#172b85]" : ""}`} onClick={() => selectAddress(address.id)}>
              <span className="font-medium">{address.name}</span> · {address.phone}
              <span className="mt-1 block text-[#6b7280]">{address.line}, {address.area}, {address.city}, {address.state} {address.pin}</span>
            </button>
          ))}
          {selected ? (
            <button type="button" className="h-12 rounded-full bg-[#fb641b] text-white" onClick={() => continueWith(selected)}>
              Deliver here · {inr(priced.total)}
            </button>
          ) : null}
        </div>
      ) : null}
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 10) {
            setError("Add the name and a 10-digit mobile number.");
            return;
          }
          if (!/^721\d{3}$/.test(form.pin)) {
            setError("Delivery is only in Purba Medinipur. PIN must start with 721.");
            return;
          }
          saveAddress({
            label: "Home",
            name: form.name.trim(),
            phone: form.phone.trim(),
            line: form.line.trim(),
            area: form.area.trim() || form.city.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pin: form.pin.trim(),
            note: "",
          });
          continueWith({ name: form.name.trim(), phone: form.phone.trim() });
        }}
      >
        <p className="text-sm font-medium">{addresses.length ? "Add a new address" : "Add your address"}</p>
        <Field label="Name"><input className={fieldClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <Field label="Mobile"><input className={fieldClass} inputMode="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
        <Field label="Address"><input className={fieldClass} value={form.line} onChange={(event) => setForm({ ...form, line: event.target.value })} /></Field>
        <Field label="Area"><input className={fieldClass} value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} /></Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="City"><input className={fieldClass} value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></Field>
          <Field label="State"><input className={fieldClass} value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} /></Field>
          <Field label="PIN"><input className={fieldClass} inputMode="numeric" value={form.pin} onChange={(event) => setForm({ ...form, pin: event.target.value })} /></Field>
        </div>
        {error ? <p className="text-sm text-[#b45309]">{error}</p> : null}
        <p className="text-sm">To pay {inr(priced.total)}</p>
        <button type="submit" className="h-12 rounded-full bg-[#fb641b] text-white">Continue to payment</button>
      </form>
      <Link to="/addresses" className="mt-3 inline-block text-sm text-[#172b85]">Saved addresses</Link>
    </TadkaShell>
  );
}
