import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  COUPONS,
  type Coupon,
  type Diet,
  type Dish,
  dishById,
  restaurantById,
} from "@/lib/food/catalog";

export const STAGES = [
  "placed",
  "accepted",
  "preparing",
  "ready",
  "assigned",
  "picked",
  "on_the_way",
  "delivered",
] as const;

export type Stage = (typeof STAGES)[number] | "rejected" | "cancelled";

export type CartLine = {
  key: string;
  dishId: string;
  restaurantId: string;
  qty: number;
  optionIds: string[];
  note: string;
};

export type Address = {
  id: string;
  label: "Home" | "Office" | "Other";
  name: string;
  phone: string;
  line: string;
  area: string;
  note: string;
};

export type OrderItem = {
  dishId: string;
  name: string;
  qty: number;
  price: number;
  note: string;
  options: string;
};

export type Order = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  items: OrderItem[];
  address: Address;
  instructions: string;
  slot: string;
  payment: "cod" | "upi";
  coupon: string;
  subtotal: number;
  discount: number;
  packaging: number;
  delivery: number;
  tax: number;
  service: number;
  total: number;
  stage: Stage;
  createdAt: number;
  partnerName: string;
  partnerPhone: string;
};

export type Review = {
  id: string;
  restaurantId: string;
  dishId?: string;
  name: string;
  stars: number;
  text: string;
  createdAt: number;
};

export type DishPatch = { price?: number; hidden?: boolean; off?: boolean; name?: string };

export type Settings = {
  deliveryFee: number;
  freeAbove: number;
  packaging: number;
  taxRate: number;
  service: number;
  accent: string;
  paper: string;
};

export type Inquiry = {
  id: string;
  name: string;
  note: string;
  createdAt: number;
  reply: string;
};

type Profile = { name: string; phone: string };

type FoodState = {
  area: string;
  profile: Profile | null;
  cart: CartLine[];
  swap: CartLine | null;
  coupon: string;
  addresses: Address[];
  addressId: string;
  orders: Order[];
  favourites: string[];
  reviews: Review[];
  patches: Record<string, DishPatch>;
  closed: Record<string, boolean>;
  extraDishes: Dish[];
  hiddenBanners: string[];
  messages: Inquiry[];
  riderOnline: boolean;
  settings: Settings;
  setArea: (area: string) => void;
  saveProfile: (profile: Profile) => void;
  signOut: () => void;
  addLine: (line: Omit<CartLine, "key" | "qty"> & { qty?: number }) => "ok" | "closed" | "off" | "swap";
  confirmSwap: () => void;
  cancelSwap: () => void;
  setQty: (key: string, qty: number) => void;
  clearCart: () => void;
  setCoupon: (code: string) => string | null;
  saveAddress: (address: Omit<Address, "id"> & { id?: string }) => void;
  removeAddress: (id: string) => void;
  selectAddress: (id: string) => void;
  placeOrder: (input: { instructions: string; slot: string; payment: "cod" | "upi" }) => Order | string;
  setStage: (id: string, stage: Stage, partner?: { name: string; phone: string }) => void;
  toggleFavourite: (id: string) => void;
  addReview: (review: Omit<Review, "id" | "createdAt">) => void;
  patchDish: (id: string, patch: DishPatch) => void;
  setClosed: (id: string, closed: boolean) => void;
  addDish: (dish: Omit<Dish, "id" | "image" | "minutes"> & { image?: string; minutes?: number }) => void;
  hideBanner: (id: string) => void;
  sendMessage: (name: string, note: string) => void;
  replyMessage: (id: string, reply: string) => void;
  setRiderOnline: (online: boolean) => void;
  setSettings: (settings: Partial<Settings>) => void;
};

const DEFAULT_SETTINGS: Settings = {
  deliveryFee: 29,
  freeAbove: 299,
  packaging: 12,
  taxRate: 0.05,
  service: 5,
  accent: "#f15a24",
  paper: "#f7f7f7",
};

function lineKey(dishId: string, optionIds: string[], note: string) {
  return `${dishId}|${[...optionIds].sort().join(",")}|${note.trim()}`;
}

export function optionPrice(dish: Dish, optionIds: string[]) {
  let extra = 0;
  const names: string[] = [];
  for (const group of dish.options ?? []) {
    const choice = group.choices.find((item) => optionIds.includes(item.id));
    if (choice) {
      extra += choice.price;
      if (choice.price || group.required) names.push(choice.name);
    }
  }
  return { extra, names };
}

export function unitPrice(dish: Dish, optionIds: string[], patches: Record<string, DishPatch>) {
  const base = patches[dish.id]?.price ?? dish.price;
  return base + optionPrice(dish, optionIds).extra;
}

export function quote(
  cart: CartLine[],
  extra: Dish[],
  patches: Record<string, DishPatch>,
  couponCode: string,
  settings: Settings,
) {
  let subtotal = 0;
  for (const line of cart) {
    const dish = dishById(line.dishId, extra);
    if (!dish) continue;
    subtotal += unitPrice(dish, line.optionIds, patches) * line.qty;
  }
  const coupon = COUPONS.find((item) => item.code === couponCode.trim().toUpperCase());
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
  const tax = Math.round(Math.max(0, subtotal - discount) * settings.taxRate);
  const service = cart.length ? settings.service : 0;
  const total = Math.max(0, subtotal - discount) + packaging + delivery + tax + service;
  return { subtotal, discount, packaging, delivery, tax, service, total, coupon: coupon ?? null };
}

export function couponError(code: string, subtotal: number): string | null {
  const coupon = COUPONS.find((item) => item.code === code.trim().toUpperCase());
  if (!coupon) return "That code is not active.";
  if (subtotal < coupon.min) return `Add ₹${coupon.min - subtotal} more to use ${coupon.code}.`;
  return null;
}

export const useFood = create<FoodState>()(
  persist(
    (set, get) => ({
      area: "Park Street",
      profile: null,
      cart: [],
      swap: null,
      coupon: "",
      addresses: [],
      addressId: "",
      orders: [],
      favourites: [],
      reviews: [],
      patches: {},
      closed: {},
      extraDishes: [],
      hiddenBanners: [],
      messages: [],
      riderOnline: false,
      settings: DEFAULT_SETTINGS,
      setArea: (area) => set({ area }),
      saveProfile: (profile) => set({ profile }),
      signOut: () => set({ profile: null }),
      addLine: (line) => {
        const dish = dishById(line.dishId, get().extraDishes);
        if (!dish) return "off";
        if (get().closed[dish.restaurantId]) return "closed";
        if (get().patches[dish.id]?.off || get().patches[dish.id]?.hidden) return "off";
        const next: CartLine = {
          key: lineKey(line.dishId, line.optionIds, line.note),
          dishId: line.dishId,
          restaurantId: line.restaurantId,
          qty: line.qty ?? 1,
          optionIds: line.optionIds,
          note: line.note,
        };
        const cart = get().cart;
        if (cart.length && cart[0].restaurantId !== next.restaurantId) {
          set({ swap: next });
          return "swap";
        }
        const existing = cart.find((item) => item.key === next.key);
        set({
          cart: existing
            ? cart.map((item) => (item.key === next.key ? { ...item, qty: item.qty + next.qty } : item))
            : [...cart, next],
        });
        return "ok";
      },
      confirmSwap: () => {
        const swap = get().swap;
        if (!swap) return;
        set({ cart: [swap], swap: null, coupon: "" });
      },
      cancelSwap: () => set({ swap: null }),
      setQty: (key, qty) =>
        set({
          cart: qty <= 0 ? get().cart.filter((item) => item.key !== key) : get().cart.map((item) => (item.key === key ? { ...item, qty } : item)),
        }),
      clearCart: () => set({ cart: [], coupon: "" }),
      setCoupon: (code) => {
        const subtotal = quote(get().cart, get().extraDishes, get().patches, "", get().settings).subtotal;
        const error = couponError(code, subtotal);
        if (error) return error;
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
      placeOrder: ({ instructions, slot, payment }) => {
        const state = get();
        const address = state.addresses.find((item) => item.id === state.addressId);
        if (!address) return "Add a delivery address.";
        if (!state.cart.length) return "Your cart is empty.";
        const restaurantId = state.cart[0].restaurantId;
        const restaurant = restaurantById(restaurantId);
        if (!restaurant || state.closed[restaurantId]) return "This kitchen is closed.";
        const priced = quote(state.cart, state.extraDishes, state.patches, state.coupon, state.settings);
        if (priced.subtotal < restaurant.minOrder) return `Minimum order is ₹${restaurant.minOrder}.`;
        const items: OrderItem[] = [];
        for (const line of state.cart) {
          const dish = dishById(line.dishId, state.extraDishes);
          if (!dish || state.patches[dish.id]?.off) return "Something in the cart is sold out. Review the cart.";
          items.push({
            dishId: dish.id,
            name: dish.name,
            qty: line.qty,
            price: unitPrice(dish, line.optionIds, state.patches),
            note: line.note,
            options: optionPrice(dish, line.optionIds).names.join(", "),
          });
        }
        const order: Order = {
          id: `TDK-${Date.now().toString(36).toUpperCase()}`,
          restaurantId,
          restaurantName: restaurant.name,
          items,
          address,
          instructions,
          slot,
          payment,
          coupon: priced.coupon?.code ?? "",
          subtotal: priced.subtotal,
          discount: priced.discount,
          packaging: priced.packaging,
          delivery: priced.delivery,
          tax: priced.tax,
          service: priced.service,
          total: priced.total,
          stage: "placed",
          createdAt: Date.now(),
          partnerName: "",
          partnerPhone: "",
        };
        set({ orders: [order, ...state.orders], cart: [], coupon: "" });
        return order;
      },
      setStage: (id, stage, partner) =>
        set({
          orders: get().orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  stage,
                  partnerName: partner?.name ?? order.partnerName,
                  partnerPhone: partner?.phone ?? order.partnerPhone,
                }
              : order,
          ),
        }),
      toggleFavourite: (id) =>
        set({
          favourites: get().favourites.includes(id)
            ? get().favourites.filter((item) => item !== id)
            : [...get().favourites, id],
        }),
      addReview: (review) =>
        set({
          reviews: [
            { ...review, id: crypto.randomUUID(), createdAt: Date.now() },
            ...get().reviews,
          ],
        }),
      patchDish: (id, patch) => set({ patches: { ...get().patches, [id]: { ...get().patches[id], ...patch } } }),
      setClosed: (id, closed) => set({ closed: { ...get().closed, [id]: closed } }),
      addDish: (dish) =>
        set({
          extraDishes: [
            ...get().extraDishes,
            {
              ...dish,
              id: `custom-${crypto.randomUUID().slice(0, 8)}`,
              image: dish.image || restaurantById(dish.restaurantId)?.image || "/food/biryani.jpg",
              minutes: dish.minutes ?? 25,
            },
          ],
        }),
      hideBanner: (id) => set({ hiddenBanners: [...get().hiddenBanners, id] }),
      sendMessage: (name, note) =>
        set({ messages: [{ id: crypto.randomUUID(), name, note, createdAt: Date.now(), reply: "" }, ...get().messages] }),
      replyMessage: (id, reply) =>
        set({ messages: get().messages.map((message) => (message.id === id ? { ...message, reply } : message)) }),
      setRiderOnline: (online) => set({ riderOnline: online }),
      setSettings: (settings) => set({ settings: { ...get().settings, ...settings } }),
    }),
    {
      name: "tadka.store.v1",
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<FoodState>;
        const next = { ...current, ...saved, settings: { ...current.settings, ...(saved.settings ?? {}) } };
        if (current.cart.length > 0) next.cart = current.cart;
        return next;
      },
    },
  ),
);

export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const unsub = useFood.persist.onFinishHydration(() => setReady(true));
    if (useFood.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);
  return ready;
}

export type { Coupon, Diet, Dish };
