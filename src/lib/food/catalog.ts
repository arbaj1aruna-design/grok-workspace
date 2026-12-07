export type Diet = "veg" | "nonveg";

export type Choice = { id: string; name: string; price: number };

export type OptionGroup = {
  id: string;
  name: string;
  required?: boolean;
  choices: Choice[];
};

export type Dish = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  mrp?: number;
  diet: Diet;
  menu: string;
  image: string;
  popular?: boolean;
  minutes: number;
  options?: OptionGroup[];
};

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  minutes: number;
  distanceKm: number;
  minOrder: number;
  costForTwo: number;
  image: string;
  area: string;
  offer?: string;
  category: string;
  blurb: string;
};

export type Coupon = {
  code: string;
  title: string;
  detail: string;
  min: number;
  kind: "flat" | "percent" | "ship";
  amount: number;
  cap?: number;
};

export const AREAS = ["Park Street", "Salt Lake", "Bandra West", "Indiranagar", "Koramangala"] as const;

export const CATEGORIES = [
  { slug: "biryani", name: "Biryani", image: "/food/biryani.jpg" },
  { slug: "pizza", name: "Pizza", image: "/food/pizza.jpg" },
  { slug: "dosa", name: "Dosa", image: "/food/dosa.jpg" },
  { slug: "noodles", name: "Noodles", image: "/food/noodles.jpg" },
  { slug: "burgers", name: "Burgers", image: "/food/burger.jpg" },
  { slug: "sweets", name: "Sweets", image: "/food/sweet.jpg" },
] as const;

export const RESTAURANTS: Restaurant[] = [
  {
    id: "charcoal-dum",
    name: "Charcoal Dum",
    cuisine: "Hyderabadi biryani",
    rating: 4.6,
    minutes: 28,
    distanceKm: 1.4,
    minOrder: 149,
    costForTwo: 450,
    image: "/food/biryani.jpg",
    area: "Park Street",
    offer: "₹80 off above ₹399",
    category: "biryani",
    blurb: "Sealed dum pots, saffron rice, and a short menu that does not wander.",
  },
  {
    id: "night-oven",
    name: "Night Oven",
    cuisine: "Wood-fired pizza",
    rating: 4.4,
    minutes: 32,
    distanceKm: 2.1,
    minOrder: 199,
    costForTwo: 600,
    image: "/food/pizza.jpg",
    area: "Bandra West",
    offer: "Free delivery above ₹299",
    category: "pizza",
    blurb: "A small oven, a short dough ferment, and pies that leave blistered.",
  },
  {
    id: "south-platform",
    name: "South Platform",
    cuisine: "Tamil tiffin",
    rating: 4.7,
    minutes: 24,
    distanceKm: 0.9,
    minOrder: 99,
    costForTwo: 280,
    image: "/food/dosa.jpg",
    area: "Indiranagar",
    offer: "20% off tiffin before noon",
    category: "dosa",
    blurb: "Crisp dosas, steel tumblers of sambar, and filter coffee if you ask.",
  },
  {
    id: "bao-broth",
    name: "Bao & Broth",
    cuisine: "Noodles and bao",
    rating: 4.3,
    minutes: 30,
    distanceKm: 2.6,
    minOrder: 149,
    costForTwo: 420,
    image: "/food/noodles.jpg",
    area: "Koramangala",
    offer: "Items at ₹149",
    category: "noodles",
    blurb: "Chilli garlic noodles and soft bao. The broth is made in the morning.",
  },
  {
    id: "patty-club",
    name: "The Patty Club",
    cuisine: "Smash burgers",
    rating: 4.5,
    minutes: 26,
    distanceKm: 1.8,
    minOrder: 149,
    costForTwo: 500,
    image: "/food/burger.jpg",
    area: "Salt Lake",
    offer: "Buy one, second at ₹99",
    category: "burgers",
    blurb: "Thin patties, melted cheese, pickles that actually taste of vinegar.",
  },
  {
    id: "mishti-room",
    name: "Mishti Room",
    cuisine: "Bengali sweets",
    rating: 4.8,
    minutes: 22,
    distanceKm: 1.1,
    minOrder: 79,
    costForTwo: 240,
    image: "/food/sweet.jpg",
    area: "Park Street",
    offer: "Free syrup jar above ₹249",
    category: "sweets",
    blurb: "Warm gulab jamun and a few sandesh that sell out. Sample kitchen menu.",
  },
];

const portion = (prices: [number, number]): OptionGroup => ({
  id: "portion",
  name: "Portion",
  required: true,
  choices: [
    { id: "regular", name: "Regular", price: prices[0] },
    { id: "family", name: "Family", price: prices[1] },
  ],
});

export const DISHES: Dish[] = [
  {
    id: "dum-mutton",
    restaurantId: "charcoal-dum",
    name: "Dum mutton biryani",
    description: "Sealed pot, slow rice, bone-in mutton.",
    price: 349,
    mrp: 399,
    diet: "nonveg",
    menu: "Dum pots",
    image: "/food/biryani.jpg",
    popular: true,
    minutes: 28,
    options: [
      portion([0, 220]),
      {
        id: "spice",
        name: "Spice",
        choices: [
          { id: "mild", name: "Mild", price: 0 },
          { id: "hot", name: "Hot", price: 0 },
        ],
      },
    ],
  },
  {
    id: "dum-chicken",
    restaurantId: "charcoal-dum",
    name: "Dum chicken biryani",
    description: "Saffron rice, fried onion, mint.",
    price: 289,
    diet: "nonveg",
    menu: "Dum pots",
    image: "/food/biryani.jpg",
    popular: true,
    minutes: 26,
    options: [portion([0, 180])],
  },
  {
    id: "dum-veg",
    restaurantId: "charcoal-dum",
    name: "Vegetable dum",
    description: "Paneer, potato, and the same sealed rice.",
    price: 239,
    diet: "veg",
    menu: "Dum pots",
    image: "/food/biryani.jpg",
    minutes: 24,
    options: [portion([0, 150])],
  },
  {
    id: "margherita",
    restaurantId: "night-oven",
    name: "Margherita",
    description: "Tomato, mozzarella, basil, olive oil.",
    price: 329,
    diet: "veg",
    menu: "Pies",
    image: "/food/pizza.jpg",
    popular: true,
    minutes: 32,
    options: [
      {
        id: "size",
        name: "Size",
        required: true,
        choices: [
          { id: "personal", name: "Personal", price: 0 },
          { id: "medium", name: "Medium", price: 90 },
          { id: "large", name: "Large", price: 160 },
        ],
      },
    ],
  },
  {
    id: "pepperoni-pie",
    restaurantId: "night-oven",
    name: "Pepper pie",
    description: "Spiced sausage, chilli honey, mozzarella.",
    price: 399,
    diet: "nonveg",
    menu: "Pies",
    image: "/food/pizza.jpg",
    popular: true,
    minutes: 34,
    options: [
      {
        id: "size",
        name: "Size",
        required: true,
        choices: [
          { id: "personal", name: "Personal", price: 0 },
          { id: "medium", name: "Medium", price: 90 },
        ],
      },
    ],
  },
  {
    id: "masala-dosa",
    restaurantId: "south-platform",
    name: "Masala dosa",
    description: "Crisp rice crepe, potato masala, two chutneys.",
    price: 149,
    diet: "veg",
    menu: "Tiffin",
    image: "/food/dosa.jpg",
    popular: true,
    minutes: 22,
  },
  {
    id: "podi-idli",
    restaurantId: "south-platform",
    name: "Podi idli",
    description: "Four idlis, gunpowder, ghee.",
    price: 119,
    diet: "veg",
    menu: "Tiffin",
    image: "/food/dosa.jpg",
    minutes: 18,
  },
  {
    id: "filter-coffee",
    restaurantId: "south-platform",
    name: "Filter coffee",
    description: "Small steel tumbler, hot milk.",
    price: 69,
    diet: "veg",
    menu: "Drinks",
    image: "/food/dosa.jpg",
    minutes: 10,
  },
  {
    id: "chilli-noodles",
    restaurantId: "bao-broth",
    name: "Chilli garlic noodles",
    description: "Wok-hot wheat noodles, scallion, sesame.",
    price: 219,
    diet: "veg",
    menu: "Wok",
    image: "/food/noodles.jpg",
    popular: true,
    minutes: 24,
  },
  {
    id: "chicken-bao",
    restaurantId: "bao-broth",
    name: "Chicken bao, two",
    description: "Steamed buns, pickled cucumber.",
    price: 189,
    diet: "nonveg",
    menu: "Bao",
    image: "/food/noodles.jpg",
    popular: true,
    minutes: 20,
  },
  {
    id: "broth-bowl",
    restaurantId: "bao-broth",
    name: "Evening broth",
    description: "Clear chicken broth, noodles, greens.",
    price: 249,
    diet: "nonveg",
    menu: "Bowls",
    image: "/food/noodles.jpg",
    minutes: 22,
  },
  {
    id: "smash-single",
    restaurantId: "patty-club",
    name: "Single smash",
    description: "One patty, American cheese, pickle, brioche.",
    price: 229,
    diet: "nonveg",
    menu: "Burgers",
    image: "/food/burger.jpg",
    popular: true,
    minutes: 20,
    options: [
      {
        id: "extra",
        name: "Add",
        choices: [
          { id: "none", name: "As is", price: 0 },
          { id: "cheese", name: "Extra cheese", price: 30 },
          { id: "double", name: "Second patty", price: 80 },
        ],
      },
    ],
  },
  {
    id: "veg-smash",
    restaurantId: "patty-club",
    name: "Veg smash",
    description: "Potato and pea patty, the same bun.",
    price: 199,
    diet: "veg",
    menu: "Burgers",
    image: "/food/burger.jpg",
    minutes: 18,
  },
  {
    id: "salt-fries",
    restaurantId: "patty-club",
    name: "Salt fries",
    description: "Crisp, salted, nothing else.",
    price: 99,
    diet: "veg",
    menu: "Sides",
    image: "/food/burger.jpg",
    minutes: 12,
  },
  {
    id: "gulab",
    restaurantId: "mishti-room",
    name: "Gulab jamun",
    description: "Two pieces, warm syrup, pistachio.",
    price: 99,
    diet: "veg",
    menu: "Hot sweets",
    image: "/food/sweet.jpg",
    popular: true,
    minutes: 15,
  },
  {
    id: "sandesh",
    restaurantId: "mishti-room",
    name: "Nolen sandesh",
    description: "Two pieces. Seasonal, when the kitchen has it.",
    price: 129,
    diet: "veg",
    menu: "Sandesh",
    image: "/food/sweet.jpg",
    minutes: 12,
  },
  {
    id: "rosogolla",
    restaurantId: "mishti-room",
    name: "Rosogolla, four",
    description: "Soft, not too sweet.",
    price: 119,
    diet: "veg",
    menu: "Cold sweets",
    image: "/food/sweet.jpg",
    minutes: 12,
  },
];

export const COUPONS: Coupon[] = [
  { code: "TADKA50", title: "₹50 off", detail: "On orders above ₹249", min: 249, kind: "flat", amount: 50 },
  { code: "FIRST20", title: "20% off", detail: "Up to ₹80, above ₹199", min: 199, kind: "percent", amount: 20, cap: 80 },
  { code: "FREESHIP", title: "Free delivery", detail: "On any order", min: 0, kind: "ship", amount: 0 },
];

export const BANNERS = [
  { id: "dum", title: "Dum pots before they sell out", subtitle: "Charcoal Dum · Park Street", image: "/food/biryani.jpg", href: "/restaurants/charcoal-dum" },
  { id: "tiffin", title: "Tiffin, still hot", subtitle: "South Platform · from ₹69", image: "/food/dosa.jpg", href: "/restaurants/south-platform" },
  { id: "pie", title: "The oven is on", subtitle: "Night Oven · wood-fired", image: "/food/pizza.jpg", href: "/restaurants/night-oven" },
];

export function restaurantById(id: string) {
  return RESTAURANTS.find((restaurant) => restaurant.id === id);
}

export function dishById(id: string, extra: Dish[] = []) {
  return [...DISHES, ...extra].find((dish) => dish.id === id);
}

export function dishesFor(restaurantId: string, extra: Dish[] = []) {
  return [...DISHES, ...extra].filter((dish) => dish.restaurantId === restaurantId);
}
