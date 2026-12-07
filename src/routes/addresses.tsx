import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Home, MapPin, Pencil, Phone, Plus, Trash2, Truck, UserRound } from "lucide-react";
import { CITIES } from "@/lib/shop/catalog";
import { quote, useShop, type Address } from "@/lib/shop/store";
import { TadkaShell, inr } from "@/components/food/ui";

export const Route = createFileRoute("/addresses")({
  head: () => ({ meta: [{ title: "Delivery address — Tadka" }] }),
  component: AddressPage,
});

const EMPTY = { id: "", label: "Home" as Address["label"], name: "", phone: "", line: "", area: "", city: "", state: "West Bengal", pin: "", note: "" };
const STATES = ["West Bengal", "Maharashtra", "Karnataka", "Delhi", "Telangana", "Tamil Nadu", "Odisha", "Bihar"];

function AddressPage() {
  const addresses = useShop((state) => state.addresses);
  const addressId = useShop((state) => state.addressId);
  const saveAddress = useShop((state) => state.saveAddress);
  const removeAddress = useShop((state) => state.removeAddress);
  const selectAddress = useShop((state) => state.selectAddress);
  const setCity = useShop((state) => state.setCity);
  const profile = useShop((state) => state.profile);
  const cart = useShop((state) => state.cart);
  const extra = useShop((state) => state.extra);
  const patches = useShop((state) => state.patches);
  const coupon = useShop((state) => state.coupon);
  const settings = useShop((state) => state.settings);
  const total = quote(cart, extra, patches, coupon, settings).total;
  const [form, setForm] = useState({ ...EMPTY, name: profile?.name || "", phone: profile?.phone || "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const box = "h-11 w-full rounded-xl border border-[#e5e7eb] bg-white px-3 text-sm";

  async function locate() {
    if (!navigator.geolocation) {
      setError("Location is off. Type the address.");
      return;
    }
    setBusy("Finding PIN…");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const response = await fetch(`/api/pin?lat=${position.coords.latitude}&lng=${position.coords.longitude}`);
        const data = await response.json();
        setForm((current) => ({
          ...current,
          line: data.line || current.line,
          area: data.area || current.area,
          city: data.city || current.city,
          state: data.state || current.state,
          pin: data.pin || current.pin,
        }));
        if (data.city) setCity(data.city);
        setBusy("");
        if (!data.pin) setError("PIN not found. Type the 6-digit PIN.");
      },
      () => {
        setBusy("");
        setError("Location is off. Type the address.");
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  return (
    <TadkaShell>
      <div className="flex items-center gap-2">
        <Truck className="size-5 text-[#ff7a1a]" />
        <div>
          <h1 className="text-xl font-bold">Delivery Address</h1>
          <p className="text-sm text-[#6b7280]">Choose a delivery address for this order</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {addresses.map((address) => {
          const on = address.id === addressId;
          return (
            <button key={address.id} type="button" className={`rounded-3xl p-3 text-left ${on ? "bg-[#fff7f0] ring-2 ring-[#ff7a1a]" : "bg-white"}`} onClick={() => selectAddress(address.id)}>
              <div className="flex items-start gap-3">
                <span className={`grid size-10 place-items-center rounded-full ${address.label === "Home" ? "bg-[#fff1e6] text-[#ff7a1a]" : "bg-[#f3e8ff] text-[#7c3aed]"}`}>
                  {address.label === "Home" ? <Home className="size-4" /> : <Building2 className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold">{address.name} – {address.phone}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${address.label === "Home" ? "bg-[#ffedd5] text-[#c2410c]" : "bg-[#f3e8ff] text-[#7c3aed]"}`}>{address.label === "Office" ? "Work" : address.label}</span>
                  </span>
                  <span className="mt-1 block text-sm text-[#6b7280]">{[address.line, address.area, address.city, address.state, address.pin].filter(Boolean).join(", ")}</span>
                </span>
                <span className={`mt-1 grid size-5 place-items-center rounded-full border-2 ${on ? "border-[#ff7a1a]" : "border-[#d1d5db]"}`}>{on ? <span className="size-2.5 rounded-full bg-[#ff7a1a]" /> : null}</span>
              </div>
              <span className="mt-2 flex justify-end gap-3 text-[#6b7280]">
                <Pencil className="size-4" onClick={(event) => { event.stopPropagation(); setForm(address); }} />
                <Trash2 className="size-4" onClick={(event) => { event.stopPropagation(); removeAddress(address.id); }} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#fff7f0] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-[#ff7a1a] text-white"><Truck className="size-4" /></span>
          <div>
            <p className="font-semibold">Deliver here</p>
            <p className="text-xs text-[#6b7280]">Estimated delivery: 2–4 days</p>
          </div>
        </div>
        <p className="text-xl font-bold text-[#ff7a1a]">{inr(total)}</p>
      </div>
      {addressId && cart.length ? (
        <button type="button" className="mt-3 h-12 w-full rounded-full bg-[#ff7a1a] font-semibold text-white" onClick={() => void navigate({ to: "/checkout" })}>Continue</button>
      ) : null}

      <h2 className="mt-5 flex items-center gap-2 text-lg font-bold"><span className="grid size-7 place-items-center rounded-full bg-[#ff7a1a] text-white"><Plus className="size-4" /></span> Add a New Address</h2>
      <form
        className="mt-3 grid gap-3 rounded-3xl bg-white p-4 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 10 || form.line.trim().length < 5) {
            setError("Add name, 10-digit phone and the full address.");
            return;
          }
          if (!/^721\d{3}$/.test(form.pin)) {
            setError("Delivery is only in Purba Medinipur. PIN must start with 721.");
            return;
          }
          saveAddress({ ...form, phone: form.phone.replace(/\D/g, "").slice(-10), area: form.area || form.city });
          if (form.city) setCity(form.city);
          setForm({ ...EMPTY, name: profile?.name || "", phone: profile?.phone || "" });
          setError("");
        }}
      >
        <label className="text-sm">Full Name *
          <span className="mt-1 flex items-center gap-2"><UserRound className="size-4 text-[#9ca3af]" /><input className={box} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></span>
        </label>
        <label className="text-sm">Mobile Number *
          <span className="mt-1 flex items-center gap-2"><Phone className="size-4 text-[#9ca3af]" /><input className={box} inputMode="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></span>
        </label>
        <label className="text-sm">Address *
          <span className="mt-1 flex items-center gap-2"><MapPin className="size-4 text-[#9ca3af]" /><input className={box} placeholder="House No., Street, Locality" value={form.line} onChange={(event) => setForm({ ...form, line: event.target.value })} /></span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">Area / Locality *
            <input className={`${box} mt-1`} placeholder="Area" value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} />
          </label>
          <label className="text-sm">City / Town *
            <select className={`${box} mt-1`} value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}>
              <option value="">Select City</option>
              {CITIES.map((city) => <option key={city}>{city}</option>)}
            </select>
          </label>
          <label className="text-sm">State *
            <select className={`${box} mt-1`} value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })}>
              {STATES.map((state) => <option key={state}>{state}</option>)}
            </select>
          </label>
          <label className="text-sm">PIN Code *
            <input className={`${box} mt-1`} inputMode="numeric" placeholder="Enter PIN Code" value={form.pin} onChange={(event) => setForm({ ...form, pin: event.target.value.replace(/\D/g, "").slice(0, 6) })} />
          </label>
        </div>
        <div className="flex gap-2">
          {(["Home", "Office", "Other"] as const).map((label) => (
            <button key={label} type="button" className={`h-9 rounded-full px-3 text-sm ${form.label === label ? "bg-[#ff7a1a] text-white" : "bg-[#f3f4f6]"}`} onClick={() => setForm({ ...form, label })}>{label === "Office" ? "Work" : label}</button>
          ))}
        </div>
        <button type="button" className="h-10 text-sm text-[#ff7a1a]" onClick={() => void locate()}>{busy || "Use my current location"}</button>
        {error ? <p className="text-sm text-[#b45309]">{error}</p> : null}
        <button type="submit" className="h-12 rounded-full bg-[#ff7a1a] font-semibold text-white">Save Address</button>
      </form>
    </TadkaShell>
  );
}
