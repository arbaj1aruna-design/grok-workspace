import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  COUPONS,
  FREE_GIFTS,
  PRODUCTS,
  productById,
  type Product,
} from "@/lib/shop/catalog";

export const STAGES = ["placed", "confirmed", "packed", "shipped", "out_for_delivery", "delivered"] as const;
export type Stage = (typeof STAGES)[number] | "cancelled";

export type CartLine = {
  key: string;
  productId: string;
  qty: number;
  color: string;
  size: string;
};

export type Address = {
  id: string;
  label: "Home" | "Office" | "Other";
  name: string;
  phone: string;
  line: string;
  area: string;
  city: string;
  state: string;
  pin: string;
  note: string;
};

export type OrderItem = {
  productId: string;
  name: string;
  qty: number;
  price: number;
  image: string;
  color: string;
  size: string;
};

export type ShopOrder = {
  id: string;
  items: OrderItem[];
  address: Address;
  payment: "cod" | "upi";
  payStatus: "pending" | "paid" | "failed";
  coupon: string;
  subtotal: number;
  discount: number;
  packaging: number;
  delivery: number;
  total: number;
  stage: Stage;
  createdAt: number;
};

export type Inquiry = { id: string; name: string; note: string; createdAt: number; reply: string };
export type Patch = { price?: number; name?: string; image?: string; images?: string[]; off?: boolean; hidden?: boolean; stock?: number };
export type Settings = {
  deliveryFee: number;
  freeAbove: number;
  packaging: number;
  accent: string;
  paper: string;
  lang: string;
  langSet: boolean;
  minOrder: number;
  banners: { title: string; line: string; image: string; on?: boolean }[];
  offers: { code: string; title: string; min: number; kind: "flat" | "percent" | "ship" | "gift"; amount: number; cap?: number }[];
};
export type Note = { id: string; text: string; createdAt: number; read: boolean };

type Profile = { name: string; phone: string; face?: string };
type Account = { name: string; phone: string; password: string };

type ShopState = {
  city: string;
  profile: Profile | null;
  cart: CartLine[];
  later: string[];
  coupon: string;
  addresses: Address[];
  addressId: string;
  orders: ShopOrder[];
  favourites: string[];
  viewed: string[];
  patches: Record<string, Patch>;
  extra: Product[];
  messages: Inquiry[];
  notes: Note[];
  history: string[];
  accounts: Account[];
  session: string;
  settings: Settings;
  setCity: (city: string) => void;
  saveProfile: (profile: Profile) => void;
  register: (input: Account) => string | null;
  login: (phone: string, password: string) => string | null;
  signOut: () => void;
  addLine: (line: Omit<CartLine, "key" | "qty"> & { qty?: number }) => "ok" | "off" | "stock";
  setQty: (key: string, qty: number) => void;
  saveForLater: (key: string) => void;
  moveToCart: (productId: string) => void;
  clearCart: () => void;
  setCoupon: (code: string) => string | null;
  saveAddress: (address: Omit<Address, "id"> & { id?: string }) => void;
  removeAddress: (id: string) => void;
  selectAddress: (id: string) => void;
  placeOrder: (payment: "cod" | "upi") => ShopOrder | string;
  completePayment: (id: string) => void;
  failPayment: (id: string) => void;
  setStage: (id: string, stage: Stage) => void;
  toggleFavourite: (id: string) => void;
  viewProduct: (id: string) => void;
  patchProduct: (id: string, patch: Patch) => void;
  addProduct: (product: Omit<Product, "id" | "images" | "reviews" | "tags" | "rating" | "warranty" | "returns"> & { image?: string; images?: string[]; shipping?: string; tags?: string[] }) => void;
  removeProduct: (id: string) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  sendMessage: (name: string, note: string) => void;
  replyMessage: (id: string, reply: string) => void;
  setSettings: (settings: Partial<Settings>) => void;
  rememberSearch: (query: string) => void;
  markNotes: () => void;
};

const DEFAULT_SETTINGS: Settings = {
  deliveryFee: 40,
  freeAbove: 499,
  packaging: 0,
  accent: "#ff7a1a",
  paper: "#f7f7f7",
  lang: "bn",
  langSet: false,
  minOrder: 100,
  banners: [
    { title: "Order ₹499+", line: "Free Tata tiffin box", image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=70" },
    { title: "Order ₹999+", line: "Free Bluetooth earphones worth ₹700", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=70" },
    { title: "Order ₹1999+", line: "Free brand new pressure cooker", image: "https://images.unsplash.com/photo-1584990347449-a8a2e1d1c4b0?auto=format&fit=crop&w=1200&q=70" },
  ],
  offers: [
    { code: "FLAT50", title: "₹50 off", min: 199, kind: "flat", amount: 50 },
    { code: "SAVE10", title: "10% off", min: 499, kind: "percent", amount: 10, cap: 150 },
    { code: "FREESHIP", title: "Free delivery", min: 299, kind: "ship", amount: 0 },
  ],
};

function lineKey(productId: string, color: string, size: string) {
  return `${productId}|${color}|${size}`;
}

export function unitPrice(product: Product, patches: Record<string, Patch>) {
  return patches[product.id]?.price ?? product.price;
}

export function stockOf(product: Product, patches: Record<string, Patch>) {
  return patches[product.id]?.stock ?? product.stock;
}

export function quote(cart: CartLine[], extra: Product[], patches: Record<string, Patch>, couponCode: string, settings: Settings) {
  let subtotal = 0;
  for (const line of cart) {
    const product = productById(line.productId, extra);
    if (!product) continue;
    subtotal += unitPrice(product, patches) * line.qty;
  }
  const offers = settings.offers?.length ? settings.offers : [];
  const coupon = offers.find((item) => item.code === couponCode.trim().toUpperCase())
    ?? offers
      .filter((item) => item.kind !== "gift" && subtotal >= item.min)
      .sort((a, b) => {
        const save = (item: (typeof offers)[number]) => item.kind === "flat" ? item.amount : item.kind === "percent" ? Math.min(item.cap ?? item.amount, Math.round((subtotal * item.amount) / 100)) : settings.deliveryFee;
        return save(b) - save(a);
      })[0];
  let discount = 0;
  let delivery = cart.length ? settings.deliveryFee : 0;
  if (subtotal >= settings.freeAbove) delivery = 0;
  if (coupon && subtotal >= coupon.min && cart.length) {
    if (coupon.kind === "flat") discount = coupon.amount;
    if (coupon.kind === "percent") discount = Math.min(coupon.cap ?? coupon.amount, Math.round((subtotal * coupon.amount) / 100));
    if (coupon.kind === "ship") delivery = 0;
  }
  discount = Math.min(discount, subtotal);
  const packaging = cart.length ? settings.packaging : 0;
  const total = Math.max(0, subtotal - discount) + packaging + delivery;
  const gifts = cart.length ? FREE_GIFTS.filter((gift) => subtotal >= gift.min) : [];
  return { subtotal, discount, packaging, delivery, total, coupon: coupon ?? null, gifts };
}

export function couponError(code: string, subtotal: number) {
  const coupon = COUPONS.find((item) => item.code === code.trim().toUpperCase());
  if (!coupon) return "That code is not active.";
  if (subtotal < coupon.min) return `Add ₹${coupon.min - subtotal} more to use ${coupon.code}.`;
  return null;
}

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      city: "Tamluk",
      profile: null,
      cart: [],
      later: [],
      coupon: "",
      addresses: [],
      addressId: "",
      orders: [],
      favourites: [],
      viewed: [],
      patches: {},
      extra: [],
      messages: [],
      notes: [],
      history: [],
      accounts: [],
      session: "",
      settings: DEFAULT_SETTINGS,
      setCity: (city) => set({ city }),
      saveProfile: (profile) => set({ profile }),
      register: ({ name, phone, password }) => {
        const mobile = phone.replace(/\D/g, "").slice(-10);
        if (name.trim().length < 2) return "Add your name.";
        if (mobile.length !== 10) return "Enter a 10-digit mobile number.";
        if (password.length < 4) return "Use at least 4 characters for the password.";
        if (get().accounts.some((item) => item.phone === mobile)) return "This number already has an account. Log in.";
        const account = { name: name.trim(), phone: mobile, password };
        set({ accounts: [...get().accounts, account], session: mobile, profile: { name: account.name, phone: mobile } });
        return null;
      },
      login: (phone, password) => {
        const mobile = phone.replace(/\D/g, "").slice(-10);
        const account = get().accounts.find((item) => item.phone === mobile);
        if (!account || account.password !== password) return "Number or password does not match.";
        set({ session: mobile, profile: { name: account.name, phone: mobile } });
        return null;
      },
      signOut: () => set({ profile: null, session: "" }),
      addLine: (line) => {
        const product = productById(line.productId, get().extra);
        if (!product || get().patches[product.id]?.off || get().patches[product.id]?.hidden) return "off";
        const qty = line.qty ?? 1;
        const key = lineKey(line.productId, line.color, line.size);
        const existing = get().cart.find((item) => item.key === key);
        const nextQty = (existing?.qty ?? 0) + qty;
        if (nextQty > stockOf(product, get().patches)) return "stock";
        set({
          cart: existing
            ? get().cart.map((item) => (item.key === key ? { ...item, qty: nextQty } : item))
            : [...get().cart, { key, productId: line.productId, qty, color: line.color, size: line.size }],
          later: get().later.filter((id) => id !== line.productId),
        });
        return "ok";
      },
      setQty: (key, qty) => {
        const line = get().cart.find((item) => item.key === key);
        if (!line) return;
        const product = productById(line.productId, get().extra);
        if (product && qty > stockOf(product, get().patches)) return;
        set({
          cart: qty <= 0 ? get().cart.filter((item) => item.key !== key) : get().cart.map((item) => (item.key === key ? { ...item, qty } : item)),
        });
      },
      saveForLater: (key) => {
        const line = get().cart.find((item) => item.key === key);
        if (!line) return;
        set({
          cart: get().cart.filter((item) => item.key !== key),
          later: get().later.includes(line.productId) ? get().later : [line.productId, ...get().later],
        });
      },
      moveToCart: (productId) => {
        const result = get().addLine({ productId, color: "", size: "", qty: 1 });
        if (result === "ok") set({ later: get().later.filter((id) => id !== productId) });
      },
      clearCart: () => set({ cart: [], coupon: "" }),
      setCoupon: (code) => {
        const subtotal = quote(get().cart, get().extra, get().patches, "", get().settings).subtotal;
        const coupon = get().settings.offers.find((item) => item.code === code.trim().toUpperCase());
        if (!coupon) return "That code is not active.";
        if (subtotal < coupon.min) return `Add ₹${coupon.min - subtotal} more to use ${coupon.code}.`;
        set({ coupon: code.trim().toUpperCase() });
        return null;
      },
      saveAddress: (address) => {
        const id = address.id || crypto.randomUUID();
        const next = { ...address, id };
        const addresses = get().addresses.some((item) => item.id === id)
          ? get().addresses.map((item) => (item.id === id ? next : item))
          : [...get().addresses, next];
        set({ addresses, addressId: id });
      },
      removeAddress: (id) =>
        set({
          addresses: get().addresses.filter((item) => item.id !== id),
          addressId: get().addressId === id ? "" : get().addressId,
        }),
      selectAddress: (id) => set({ addressId: id }),
      placeOrder: (payment) => {
        const state = get();
        if (!state.session) return "Sign in before you order.";
        const address = state.addresses.find((item) => item.id === state.addressId);
        if (!address) return "Add a delivery address.";
        if (!/^721\d{3}$/.test(address.pin)) return "Delivery is only in Purba Medinipur. Use a PIN that starts with 721.";
        const live = state.cart.filter((line) => {
          const product = productById(line.productId, state.extra);
          return Boolean(product && !state.patches[product.id]?.off && !state.patches[product.id]?.hidden);
        });
        if (!live.length) return "The cart items are not in the shop. Add a dish again.";
        const priced = quote(live, state.extra, state.patches, state.coupon, state.settings);
        if (priced.subtotal < (state.settings.minOrder || 100)) return `Minimum order is ₹${state.settings.minOrder || 100}.`;
        const items: OrderItem[] = [];
        for (const line of live) {
          const product = productById(line.productId, state.extra);
          if (!product) continue;
          if (line.qty > stockOf(product, state.patches)) return `${product.title} does not have enough stock.`;
          items.push({
            productId: product.id,
            name: state.patches[product.id]?.name || product.title,
            qty: line.qty,
            price: unitPrice(product, state.patches),
            image: state.patches[product.id]?.image || product.images[0] || "",
            color: line.color,
            size: line.size,
          });
        }
        const order: ShopOrder = {
          id: `TDK-${Date.now().toString(36).toUpperCase()}`,
          items,
          address,
          payment,
          payStatus: "pending",
          coupon: priced.coupon?.code ?? "",
          subtotal: priced.subtotal,
          discount: priced.discount,
          packaging: priced.packaging,
          delivery: priced.delivery,
          total: priced.total,
          stage: "placed",
          createdAt: Date.now(),
        };
        set({
          orders: [order, ...state.orders],
          cart: live,
          notes: [{ id: crypto.randomUUID(), text: `${order.id} payment pending`, createdAt: Date.now(), read: false }, ...state.notes],
        });
        return order;
      },
      completePayment: (id) => {
        const state = get();
        const order = state.orders.find((item) => item.id === id);
        if (!order || order.payStatus === "paid") return;
        const patches = { ...state.patches };
        for (const item of order.items) {
          const product = productById(item.productId, state.extra);
          if (!product) continue;
          patches[product.id] = { ...patches[product.id], stock: Math.max(0, stockOf(product, state.patches) - item.qty) };
        }
        set({
          orders: state.orders.map((item) => (item.id === id ? { ...item, payStatus: "paid" } : item)),
          cart: [],
          coupon: "",
          patches,
          notes: [{ id: crypto.randomUUID(), text: `${id} paid`, createdAt: Date.now(), read: false }, ...state.notes],
        });
      },
      failPayment: (id) =>
        set({
          orders: get().orders.map((order) => (order.id === id && order.payStatus === "pending" ? { ...order, payStatus: "failed" } : order)),
        }),
      setStage: (id, stage) =>
        set({
          orders: get().orders.map((order) => (order.id === id ? { ...order, stage } : order)),
          notes: [{ id: crypto.randomUUID(), text: `${id} is now ${stage.replaceAll("_", " ")}`, createdAt: Date.now(), read: false }, ...get().notes].slice(0, 20),
        }),
      toggleFavourite: (id) =>
        set({
          favourites: get().favourites.includes(id) ? get().favourites.filter((item) => item !== id) : [id, ...get().favourites],
        }),
      viewProduct: (id) => set({ viewed: [id, ...get().viewed.filter((item) => item !== id)].slice(0, 12) }),
      patchProduct: (id, patch) => set({ patches: { ...get().patches, [id]: { ...get().patches[id], ...patch } } }),
      addProduct: (product) => {
        const names = ["অর্পিতা", "সোহম", "মিতা", "তাপস", "রুমা", "বিপ্লব", "কাবিতা", "অনুপ"];
        const lines = ["খুব ভালো লেগেছে।", "গরম গরম এসেছে।", "স্বাদ একটু কম।", "দেরি হয়েছে কিন্তু ঠিক আছে।", "পরিমাণ ভালো।", "আবার খাব।", "দাম একটু বেশি।", "প্যাকেজিং ভালো।"];
        const reviews = names.slice(0, 4).map((name, index) => ({ name, rating: index % 3 === 2 ? 3 : 5, comment: lines[index] || lines[0] }));
        const images = product.images?.length ? product.images : (product.image || "").split(",").map((item) => item.trim()).filter((item) => item.startsWith("http") || item.startsWith("data:"));
        set({
          extra: [
            {
              ...product,
              id: `custom-${crypto.randomUUID().slice(0, 8)}`,
              images: images.length ? images : ["https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=70"],
              reviews,
              tags: ["food", product.category, ...(product.tags || [])],
              rating: 4,
              warranty: "Hot and fresh",
              returns: "Report a wrong dish within 15 minutes",
              shipping: product.shipping || "30–40 min",
            },
            ...get().extra,
          ],
        });
      },
      removeProduct: (id) =>
        set({
          extra: get().extra.filter((item) => item.id !== id),
          patches: { ...get().patches, [id]: { ...get().patches[id], hidden: true } },
        }),
      updateProduct: (id, patch) =>
        set({
          extra: get().extra.map((item) => (item.id === id ? { ...item, ...patch, id: item.id } : item)),
        }),
      sendMessage: (name, note) => {
        const lower = note.toLowerCase();
        let reply = "";
        if (/payment|pay|upi|qr|pending|refund|পেমেন্ট|টাকা/.test(lower)) reply = "Payment is pending until it succeeds. If money was cut and the order still shows pending, send the order id. The cart stays until payment is successful.";
        else if (/order|delivery|late|ডেলিভারি|অর্ডার/.test(lower)) reply = "Your order stays in history with its id. Delivery is only for Purba Medinipur PIN codes starting with 721.";
        else if (/address|pin|ঠিকানা/.test(lower)) reply = "Add the address yourself. We deliver only in Purba Medinipur, PIN starting with 721.";
        set({ messages: [{ id: crypto.randomUUID(), name, note, createdAt: Date.now(), reply }, ...get().messages] });
      },
      replyMessage: (id, reply) =>
        set({ messages: get().messages.map((message) => (message.id === id ? { ...message, reply } : message)) }),
      setSettings: (settings) => set({ settings: { ...get().settings, ...settings } }),
      rememberSearch: (query) => {
        const clean = query.trim();
        if (clean.length < 2) return;
        set({ history: [clean, ...get().history.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8) });
      },
      markNotes: () => set({ notes: get().notes.map((note) => ({ ...note, read: true })) }),
    }),
    {
      name: "bazaar.store.v1",
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<ShopState>;
        return { ...current, ...saved, settings: { ...current.settings, ...(saved.settings ?? {}) } };
      },
    },
  ),
);

export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const unsub = useShop.persist.onFinishHydration(() => setReady(true));
    if (useShop.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);
  return ready;
}
