import raw from "./products.json";

export type Review = { name: string; rating: number; comment: string };

export type Product = {
  id: string;
  title: string;
  brand: string;
  description: string;
  category: string;
  price: number;
  mrp: number;
  rating: number;
  stock: number;
  images: string[];
  warranty: string;
  returns: string;
  shipping: string;
  reviews: Review[];
  tags: string[];
};

const INDIA_PICKS: Product[] = [
  pick("in-rice", "India Gate Basmati Rice 5kg", "India Gate", "Long grain basmati for everyday meals.", "grocery", 649, 799, "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80"),
  pick("in-oil", "Mustard Oil 1L", "Emami", "Kacchi ghani mustard oil.", "grocery", 189, 230, "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80"),
  pick("in-tea", "Assam Tea 500g", "Tata Tea", "Strong morning tea.", "snacks", 245, 299, "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80"),
  pick("in-atta", "Chakki Atta 10kg", "Aashirvaad", "Whole wheat flour for rotis.", "grocery", 429, 499, "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80"),
  pick("in-kurta", "Cotton Kurta", "Manyavar", "Festive cotton kurta.", "mens-fashion", 1299, 2499, "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"),
  pick("in-saree", "Banarasi Saree", "Sabyasachi", "Silk saree with a gold border.", "womens-fashion", 3499, 5999, "https://images.unsplash.com/photo-1610030469668-8b8d8d0c1c8e?auto=format&fit=crop&w=800&q=80"),
  pick("in-jhumka", "Gold-tone Jhumkas", "Tanishq", "Temple jhumkas for festive wear.", "accessories", 899, 1499, "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"),
  pick("in-bat", "Kashmir Willow Cricket Bat", "SS", "Full-size bat for club games.", "sports", 1899, 2799, "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=800&q=80"),
  pick("in-cooker", "Pressure Cooker 5L", "Prestige", "Aluminium cooker for dal and rice.", "appliances", 1599, 2199, "https://images.unsplash.com/photo-1584990347449-a8a2e1d1c4b0?auto=format&fit=crop&w=800&q=80"),
  pick("in-tiffin", "Steel Tiffin 3 Layer", "Milton", "Lunch box for office and school.", "home-kitchen", 499, 699, "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80"),
  pick("in-agarbatti", "Sandal Agarbatti", "Cycle", "Pack of incense sticks.", "home-kitchen", 89, 120, "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80"),
  pick("in-helmet", "ISI Helmet", "Vega", "Full-face helmet for city rides.", "auto", 1499, 1999, "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80"),
];

function pick(id: string, title: string, brand: string, description: string, category: string, price: number, mrp: number, image: string): Product {
  return {
    id, title, brand, description, category, price, mrp, rating: 4.5, stock: 40,
    images: [image], warranty: "Store warranty", returns: "7 day return", shipping: "Ships in 2 days",
    reviews: [{ name: "Riya", rating: 5, comment: "Good for home." }], tags: ["india", category],
  };
}

function cheap(id: string, title: string, brand: string, description: string, category: string, price: number, mrp: number, image: string): Product {
  return {
    id, title, brand, description, category, price, mrp, rating: 0, stock: 80,
    images: [image], warranty: "No extra warranty", returns: "7 day return", shipping: "Ships in 3–5 days",
    reviews: [], tags: ["value", category],
  };
}

const VALUE: Product[] = [
  cheap("v-kurti-1", "Printed Cotton Kurti", "Local weave", "Everyday kurti.", "kurtis", 199, 499, "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=70"),
  cheap("v-kurti-2", "Anarkali Kurti", "Local weave", "Flared kurti for daily wear.", "kurtis", 249, 599, "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=70"),
  cheap("v-saree-1", "Cotton Saree", "Handloom", "Light cotton saree.", "sarees", 349, 899, "https://images.unsplash.com/photo-1610030469668-8b8d8d0c1c8e?auto=format&fit=crop&w=600&q=70"),
  cheap("v-saree-2", "Daily Wear Saree", "Handloom", "Easy drape saree.", "sarees", 399, 999, "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=70"),
  cheap("v-shirt", "Casual Shirt", "Street", "Cotton shirt.", "shirts", 249, 599, "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=70"),
  cheap("v-tee", "Graphic T-Shirt", "Street", "Soft tee.", "tshirts", 149, 399, "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=70"),
  cheap("v-jeans", "Slim Jeans", "Denim co", "Daily jeans.", "jeans", 399, 899, "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=70"),
  cheap("v-jhumka", "Oxidised Jhumkas", "Bazaar", "Light jhumkas.", "jewellery", 79, 199, "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=70"),
  cheap("v-chain", "Daily Chain", "Bazaar", "Simple chain.", "jewellery", 99, 249, "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=70"),
  cheap("v-bag", "Tote Bag", "Carry", "College tote.", "bags", 199, 499, "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=70"),
  cheap("v-sling", "Sling Bag", "Carry", "Small sling.", "bags", 249, 599, "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=70"),
  cheap("v-sneaker", "Canvas Sneakers", "Step", "White sneakers.", "shoes", 399, 899, "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=70"),
  cheap("v-slipper", "House Slippers", "Step", "Soft slippers.", "shoes", 149, 299, "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=600&q=70"),
  cheap("v-watch", "Analog Watch", "Time", "Everyday watch.", "watches", 199, 499, "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=70"),
  cheap("v-kajal", "Kajal Pencil", "Glow", "Smudge kajal.", "beauty", 49, 99, "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=70"),
  cheap("v-lip", "Matte Lipstick", "Glow", "Daily lipstick.", "beauty", 99, 249, "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=70"),
  cheap("v-wash", "Face Wash 100ml", "Glow", "Gentle face wash.", "skincare", 89, 149, "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=70"),
  cheap("v-cream", "Moisturiser 50ml", "Glow", "Light cream.", "skincare", 129, 249, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=70"),
  cheap("v-frock", "Kids Frock", "Tiny", "Cotton frock.", "kids-fashion", 199, 449, "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=600&q=70"),
  cheap("v-kids-tee", "Kids T-Shirt", "Tiny", "Soft kids tee.", "kids-fashion", 149, 299, "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=600&q=70"),
  cheap("v-bottle", "Steel Bottle 1L", "Home", "Water bottle.", "home-kitchen", 199, 399, "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=70"),
  cheap("v-mug", "Coffee Mug", "Home", "Ceramic mug.", "home-kitchen", 99, 199, "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=70"),
  cheap("v-sheet", "Single Bedsheet", "Home", "Printed bedsheet.", "home-kitchen", 299, 699, "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=70"),
  cheap("v-toy", "Toy Car", "Play", "Pull-back car.", "toys", 99, 199, "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=600&q=70"),
  cheap("v-doll", "Soft Doll", "Play", "Small doll.", "toys", 149, 349, "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=600&q=70"),
  cheap("v-ball", "Cricket Tennis Ball", "Play", "Pack of 3.", "sports", 79, 129, "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=600&q=70"),
  cheap("v-mat", "Yoga Mat", "Fit", "Basic mat.", "sports", 299, 599, "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=600&q=70"),
  cheap("v-cover", "Phone Cover", "Gadget", "Plain cover.", "electronics", 49, 149, "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=600&q=70"),
  cheap("v-buds", "Wired Earphones", "Gadget", "In-ear wired set.", "headphones", 149, 399, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=70"),
  cheap("v-cable", "Charging Cable", "Gadget", "1 metre cable.", "electronics", 79, 199, "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=70"),
  cheap("v-book", "Ruled Notebook", "Study", "200 pages.", "books", 49, 99, "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=70"),
  cheap("v-pen", "Pen Set", "Study", "Pack of 10.", "books", 39, 79, "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=70"),
  cheap("v-snack", "Namkeen 400g", "Kitchen", "Spicy mix.", "snacks", 40, 70, "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&q=70"),
  cheap("v-biscuit", "Marie Biscuits", "Kitchen", "Family pack.", "snacks", 30, 45, "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=70"),
  cheap("v-bowl", "Pet Bowl", "Paw", "Steel bowl.", "pets", 99, 179, "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=600&q=70"),
  cheap("v-mens", "Men Cotton Shirt", "Street", "Office shirt.", "mens-fashion", 299, 699, "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=70"),
  cheap("v-women", "Women Top", "Street", "Daily top.", "womens-fashion", 179, 449, "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=70"),
];

function meal(id: string, title: string, brand: string, description: string, category: string, price: number, mrp: number, minutes: string, image: string, reviews: Review[]): Product {
  return {
    id, title, brand, description, category, price, mrp, rating: reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : 4.4,
    stock: 40, images: [image], warranty: "Hot and fresh", returns: "Report a wrong dish within 15 minutes", shipping: minutes,
    reviews, tags: ["food", category, "delivery"],
  };
}

const FOOD: Product[] = [
  meal("fd-burger-1", "Classic Chicken Burger", "Tadka Grill", "Crispy chicken, cheese and lettuce.", "burger", 149, 199, "20–25 min", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=70", [{ name: "Arjun", rating: 5, comment: "Crispy and hot." }, { name: "Neha", rating: 4, comment: "Good sauce." }]),
  meal("fd-burger-2", "Veg Cheese Burger", "Tadka Grill", "Potato patty, cheese and onions.", "burger", 129, 179, "20–25 min", "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=70", [{ name: "Sana", rating: 4, comment: "Filling veg burger." }]),
  meal("fd-burger-3", "Double Patty Burger", "Tadka Grill", "Two patties with extra cheese.", "burger", 189, 249, "25–30 min", "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=70", [{ name: "Rohit", rating: 5, comment: "Worth the price." }]),
  meal("fd-biryani-1", "Hyderabadi Chicken Biryani", "Dum House", "Basmati rice, chicken and raita.", "biryani", 249, 329, "30–40 min", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=70", [{ name: "Imran", rating: 5, comment: "Real dum flavour." }, { name: "Pooja", rating: 5, comment: "Plenty of chicken." }]),
  meal("fd-biryani-2", "Veg Dum Biryani", "Dum House", "Vegetables and saffron rice.", "biryani", 179, 229, "30–35 min", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70", [{ name: "Kavya", rating: 4, comment: "Light and tasty." }]),
  meal("fd-biryani-3", "Mutton Biryani", "Dum House", "Slow cooked mutton biryani.", "biryani", 349, 429, "35–45 min", "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=70", [{ name: "Farhan", rating: 5, comment: "Soft mutton." }]),
  meal("fd-pizza-1", "Margherita Pizza", "Slice Bar", "Tomato, mozzarella and basil.", "pizza", 199, 279, "25–35 min", "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=70", [{ name: "Aisha", rating: 4, comment: "Thin crust, hot." }]),
  meal("fd-pizza-2", "Farmhouse Pizza", "Slice Bar", "Onion, capsicum, tomato and corn.", "pizza", 299, 399, "25–35 min", "https://images.unsplash.com/photo-1548365328-8c6db3220e4c?auto=format&fit=crop&w=800&q=70", [{ name: "Dev", rating: 5, comment: "Loaded toppings." }]),
  meal("fd-pizza-3", "Pepperoni Pizza", "Slice Bar", "Cheese and pepperoni.", "pizza", 349, 449, "25–35 min", "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=70", [{ name: "Nina", rating: 5, comment: "Best pizza here." }]),
  meal("fd-combo-1", "Burger Combo", "Tadka Grill", "Burger, fries and a cold drink.", "combo", 249, 349, "20–30 min", "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=70", [{ name: "Ravi", rating: 5, comment: "Good value combo." }]),
  meal("fd-combo-2", "Biryani Combo", "Dum House", "Biryani, salad and a drink.", "combo", 299, 399, "30–40 min", "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=70", [{ name: "Meera", rating: 4, comment: "Enough for one." }]),
  meal("fd-combo-3", "Pizza Meal for 2", "Slice Bar", "Medium pizza, garlic bread and drink.", "combo", 499, 649, "30–40 min", "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=70", [{ name: "Aman", rating: 5, comment: "Perfect share meal." }]),
  meal("fd-fries", "Peri Peri Fries", "Tadka Grill", "Crispy fries with peri peri salt.", "burger", 99, 149, "15–20 min", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=70", [{ name: "Tina", rating: 4, comment: "Crunchy." }]),
  meal("fd-chicken", "Fried Chicken 4 pcs", "Tadka Grill", "Crispy fried chicken.", "meals", 229, 299, "25–30 min", "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=70", [{ name: "Kabir", rating: 5, comment: "Hot and crisp." }]),
  meal("fd-momos", "Steamed Chicken Momos", "Hill Kitchen", "Eight momos with chutney.", "rolls", 129, 169, "20–30 min", "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=70", [{ name: "Sneha", rating: 4, comment: "Juicy momos." }]),
  meal("fd-roll", "Chicken Kathi Roll", "Hill Kitchen", "Egg wrap with chicken tikka.", "rolls", 149, 199, "20–25 min", "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=70", [{ name: "Ali", rating: 5, comment: "Soft wrap." }]),
  meal("fd-dosa", "Masala Dosa", "South Counter", "Crisp dosa, potato and sambar.", "meals", 119, 159, "20–30 min", "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=70", [{ name: "Lakshmi", rating: 5, comment: "Crisp and fresh." }]),
  meal("fd-idli", "Idli Sambar", "South Counter", "Four idlis with sambar.", "meals", 89, 129, "15–25 min", "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=70", [{ name: "Ramesh", rating: 4, comment: "Soft idli." }]),
  meal("fd-thali", "Veg Thali", "Home Kitchen", "Dal, sabzi, rice, roti and sweet.", "meals", 179, 229, "25–35 min", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=70", [{ name: "Anu", rating: 5, comment: "Like a home meal." }]),
  meal("fd-butter", "Butter Chicken", "Home Kitchen", "Creamy chicken with butter naan.", "meals", 269, 339, "30–40 min", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=70", [{ name: "Sara", rating: 5, comment: "Rich gravy." }]),
  meal("fd-paneer", "Paneer Butter Masala", "Home Kitchen", "Paneer in tomato gravy with naan.", "meals", 229, 289, "25–35 min", "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=800&q=70", [{ name: "Nidhi", rating: 4, comment: "Creamy paneer." }]),
  meal("fd-noodles", "Hakka Noodles", "Wok Street", "Stir fried veg noodles.", "meals", 149, 199, "20–30 min", "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=800&q=70", [{ name: "Jay", rating: 4, comment: "Smoky wok taste." }]),
  meal("fd-rice", "Chicken Fried Rice", "Wok Street", "Egg fried rice with chicken.", "meals", 169, 219, "20–30 min", "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=70", [{ name: "Omar", rating: 4, comment: "Good portion." }]),
  meal("fd-pasta", "White Sauce Pasta", "Slice Bar", "Creamy pasta with vegetables.", "meals", 199, 259, "25–30 min", "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=70", [{ name: "Rhea", rating: 5, comment: "Creamy and hot." }]),
  meal("fd-sandwich", "Grilled Cheese Sandwich", "Tadka Grill", "Toasted cheese sandwich.", "burger", 99, 139, "15–20 min", "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=70", [{ name: "Isha", rating: 4, comment: "Crisp bread." }]),
  meal("fd-samosa", "Samosa 2 pcs", "Home Kitchen", "Potato samosas with chutney.", "meals", 49, 79, "15–20 min", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=70", [{ name: "Gita", rating: 5, comment: "Crisp outside." }]),
  meal("fd-shake", "Chocolate Shake", "Slice Bar", "Thick chocolate milkshake.", "desserts", 129, 169, "15–20 min", "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=70", [{ name: "Yash", rating: 4, comment: "Very thick." }]),
  meal("fd-ice", "Vanilla Ice Cream", "Slice Bar", "Two scoops.", "desserts", 79, 119, "15–20 min", "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=800&q=70", [{ name: "Mia", rating: 4, comment: "Cold and sweet." }]),
  meal("fd-cake", "Chocolate Brownie", "Slice Bar", "Warm brownie.", "desserts", 99, 149, "15–25 min", "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=70", [{ name: "Priya", rating: 5, comment: "Fudgy." }]),
  meal("fd-coffee", "Cold Coffee", "Slice Bar", "Iced coffee with cream.", "desserts", 99, 139, "15–20 min", "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=70", [{ name: "Neil", rating: 4, comment: "Not too sweet." }]),
  meal("fd-rosogolla", "Rosogolla Box", "Tamluk Sweets", "Six spongy rosogollas.", "sweets", 120, 160, "20–30 min", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70", [{ name: "Ruma", rating: 5, comment: "Fresh from the shop." }]),
  meal("fd-sandesh", "Nolen Gur Sandesh", "Tamluk Sweets", "Box of date-palm jaggery sandesh.", "sweets", 180, 240, "20–30 min", "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70", [{ name: "Bapi", rating: 5, comment: "Proper nolen gur." }]),
  meal("fd-doi", "Mishti Doi", "Tamluk Sweets", "Clay pot of sweet curd.", "sweets", 70, 90, "15–25 min", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=70", [{ name: "Soma", rating: 4, comment: "Thick and sweet." }]),
  meal("fd-jilipi", "Jilipi 4 pcs", "Tamluk Sweets", "Hot syrupy jilipi.", "sweets", 60, 80, "15–25 min", "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=70", [{ name: "Tapan", rating: 5, comment: "Crisp and juicy." }]),
  meal("fd-langcha", "Langcha Box", "Tamluk Sweets", "Four langcha in a box.", "sweets", 140, 180, "20–30 min", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=70", [{ name: "Mita", rating: 4, comment: "Soft inside." }]),
  meal("fd-sitabhog", "Sitabhog Mihidana", "Tamluk Sweets", "Mixed sweet box.", "sweets", 220, 280, "25–35 min", "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70", [{ name: "Anup", rating: 5, comment: "Nice gift box." }]),
  meal("fd-fish", "Katla Kalia", "River Kitchen", "Bengali fish curry with rice.", "meals", 220, 280, "30–40 min", "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=70", [{ name: "Shyam", rating: 5, comment: "Home style gravy." }]),
  meal("fd-prawn", "Chingri Malai Curry", "River Kitchen", "Prawn in coconut gravy.", "meals", 280, 340, "30–40 min", "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=800&q=70", [{ name: "Lata", rating: 5, comment: "Rich malai." }]),
  meal("fd-luchi", "Luchi Alur Dom", "Tamluk Tiffin", "Four luchi with potato curry.", "meals", 90, 120, "15–25 min", "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=70", [{ name: "Bubu", rating: 4, comment: "Hot luchi." }]),
  meal("fd-kochuri", "Radhaballavi 2 pcs", "Tamluk Tiffin", "Stuffed kochuri with cholar dal.", "meals", 80, 110, "15–25 min", "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=70", [{ name: "Piu", rating: 5, comment: "Flaky and hot." }]),
  meal("fd-tele", "Telebhaja Plate", "Tamluk Tiffin", "Beguni, aloor chop and phuluri.", "meals", 70, 100, "15–20 min", "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=70", [{ name: "Raju", rating: 4, comment: "Evening snack." }]),
  meal("fd-mutton", "Kosha Mangsho", "River Kitchen", "Slow cooked mutton with roti.", "meals", 320, 390, "35–45 min", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=70", [{ name: "Asif", rating: 5, comment: "Dark gravy, tender meat." }]),
  meal("fd-eggroll", "Egg Chicken Roll", "Tamluk Tiffin", "Kolkata style egg roll.", "rolls", 90, 120, "15–25 min", "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=70", [{ name: "Soham", rating: 4, comment: "Spicy and filling." }]),
  meal("fd-tea", "Cutting Chai", "Tamluk Tiffin", "Strong milk tea.", "meals", 20, 30, "10–15 min", "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=70", [{ name: "Gopal", rating: 4, comment: "Perfect evening tea." }]),
  meal("gift-tiffin", "Tata Tiffin Box", "Tata", "3 layer steel tiffin. Free on food orders of ₹499 or more.", "gifts", 499, 499, "With your order", "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=70", [{ name: "Shop", rating: 5, comment: "Free when the food bill is ₹499 or more." }]),
  meal("gift-buds", "Bluetooth Earphones", "Audio", "Wireless earphones worth ₹700. Free on food orders of ₹999 or more.", "gifts", 700, 700, "With your order", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=70", [{ name: "Shop", rating: 5, comment: "Free when the food bill is ₹999 or more." }]),
  meal("gift-cooker", "Pressure Cooker", "Kitchen", "Brand new pressure cooker. Free on food orders of ₹1999 or more.", "gifts", 1299, 1299, "With your order", "https://images.unsplash.com/photo-1584990347449-a8a2e1d1c4b0?auto=format&fit=crop&w=800&q=70", [{ name: "Shop", rating: 5, comment: "Free when the food bill is ₹1999 or more." }]),
];

export const PRODUCTS: Product[] = [
  meal("fd-biryani-1", "Hyderabadi Chicken Biryani", "Dum House", "Basmati rice, chicken and raita.", "biryani", 249, 329, "30–40 min", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80", [{ name: "Imran", rating: 5, comment: "Real dum flavour." }, { name: "Pooja", rating: 4, comment: "Plenty of chicken." }]),
  meal("fd-biryani-2", "Veg Dum Biryani", "Dum House", "Vegetables and saffron rice.", "biryani", 179, 229, "30–35 min", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80", [{ name: "Kavya", rating: 4, comment: "Light and tasty." }]),
  meal("fd-biryani-3", "Mutton Biryani", "Dum House", "Slow cooked mutton biryani.", "biryani", 349, 429, "35–45 min", "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80", [{ name: "Farhan", rating: 5, comment: "Soft mutton." }]),
  meal("fd-biryani-4", "Kolkata Chicken Biryani", "Dum House", "Light potato chicken biryani with egg.", "biryani", 229, 299, "30–40 min", "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=900&q=80", [{ name: "Ruma", rating: 5, comment: "আলুর বিরিয়ানি দারুণ।" }]),
  meal("fd-biryani-5", "Egg Biryani", "Dum House", "Boiled egg dum biryani.", "biryani", 169, 219, "25–35 min", "https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?auto=format&fit=crop&w=900&q=80", [{ name: "Soham", rating: 4, comment: "ডিম নরম।" }]),
  meal("fd-biryani-6", "Prawn Biryani", "River Kitchen", "Prawn biryani with fried onion.", "biryani", 299, 379, "35–45 min", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80", [{ name: "Lata", rating: 5, comment: "চিংড়ি বেশি।" }]),
  meal("fd-biryani-7", "Paneer Biryani", "Dum House", "Paneer cubes in saffron rice.", "biryani", 199, 259, "30–35 min", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80", [{ name: "Nidhi", rating: 4, comment: "পনির সফট।" }]),
  meal("fd-biryani-8", "Family Chicken Biryani", "Dum House", "Large pack for three people.", "biryani", 599, 749, "40–50 min", "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80", [{ name: "Anup", rating: 5, comment: "পরিবারের জন্য যথেষ্ট।" }]),
];

export const CATEGORIES = [
  { slug: "sweets", name: "Sweets", tint: "#db2777" },
  { slug: "gifts", name: "Free gifts", tint: "#0369a1" },
  { slug: "biryani", name: "Biryani", tint: "#c2410c" },
  { slug: "burger", name: "Burgers", tint: "#b45309" },
  { slug: "pizza", name: "Pizza", tint: "#ea580c" },
  { slug: "combo", name: "Combo meals", tint: "#16a34a" },
  { slug: "rolls", name: "Rolls & wraps", tint: "#d97706" },
  { slug: "meals", name: "Meals", tint: "#15803d" },
  { slug: "desserts", name: "Desserts", tint: "#db2777" },
  { slug: "electronics", name: "Smartphones & Electronics", tint: "#172b85" },
  { slug: "laptops", name: "Laptops & Computers", tint: "#0f766e" },
  { slug: "mens-fashion", name: "Men's Fashion", tint: "#1d4ed8" },
  { slug: "womens-fashion", name: "Women's Fashion", tint: "#7c3aed" },
  { slug: "kids-fashion", name: "Kids Fashion", tint: "#db2777" },
  { slug: "shoes", name: "Shoes & Footwear", tint: "#b45309" },
  { slug: "watches", name: "Watches", tint: "#111827" },
  { slug: "beauty", name: "Beauty & Personal Care", tint: "#be185d" },
  { slug: "home-kitchen", name: "Home & Kitchen", tint: "#c2410c" },
  { slug: "furniture", name: "Furniture", tint: "#92400e" },
  { slug: "grocery", name: "Grocery & Daily Essentials", tint: "#15803d" },
  { slug: "fruits", name: "Fruits & Vegetables", tint: "#16a34a" },
  { slug: "snacks", name: "Snacks & Beverages", tint: "#ea580c" },
  { slug: "books", name: "Books & Stationery", tint: "#1e3a8a" },
  { slug: "toys", name: "Toys & Baby Products", tint: "#7c3aed" },
  { slug: "sports", name: "Sports & Fitness", tint: "#0369a1" },
  { slug: "auto", name: "Automobile Accessories", tint: "#334155" },
  { slug: "appliances", name: "Home Appliances", tint: "#4338ca" },
  { slug: "accessories", name: "Accessories", tint: "#6d28d9" },
  { slug: "pets", name: "Pet Products", tint: "#0f766e" },
  { slug: "sarees", name: "Sarees", tint: "#7c3aed" },
  { slug: "kurtis", name: "Kurtis", tint: "#db2777" },
  { slug: "shirts", name: "Shirts", tint: "#1d4ed8" },
  { slug: "tshirts", name: "T-Shirts", tint: "#0ea5e9" },
  { slug: "jeans", name: "Jeans", tint: "#1e3a8a" },
  { slug: "jewellery", name: "Jewellery", tint: "#a16207" },
  { slug: "headphones", name: "Headphones", tint: "#111827" },
  { slug: "smartwatches", name: "Smartwatches", tint: "#334155" },
  { slug: "bags", name: "Bags & Accessories", tint: "#6d28d9" },
  { slug: "skincare", name: "Skincare", tint: "#be185d" },
] as const;

const CATEGORY_WORDS: Record<string, string[]> = {
  sarees: ["saree", "sari"],
  kurtis: ["kurti", "kurta"],
  shirts: ["shirt"],
  tshirts: ["t-shirt", "tshirt", "tee"],
  jeans: ["jean", "denim"],
  jewellery: ["jewel", "jhumka", "necklace", "earring", "ring"],
  headphones: ["headphone", "earphone", "earbuds"],
  smartwatches: ["smartwatch", "smart watch"],
  bags: ["bag", "backpack", "handbag"],
  skincare: ["skin", "cream", "serum", "lotion"],
};

export function inCategory(product: Product, slug: string) {
  if (product.category === slug) return true;
  const words = CATEGORY_WORDS[slug];
  if (!words) return false;
  const hay = `${product.title} ${product.brand} ${product.tags.join(" ")} ${product.description}`.toLowerCase();
  return words.some((word) => hay.includes(word));
}

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CITIES = ["Tamluk", "Kolkata", "Mumbai", "Bengaluru", "Delhi", "Hyderabad", "Chennai"] as const;

export type Coupon = {
  code: string;
  title: string;
  detail: string;
  min: number;
  kind: "flat" | "percent" | "ship" | "gift";
  amount: number;
  cap?: number;
};

export const COUPONS: Coupon[] = [
  { code: "TIFFIN", title: "Free Tata tiffin box", detail: "On food orders of ₹499 or more", min: 499, kind: "gift", amount: 0 },
  { code: "BUDS", title: "Free Bluetooth earphones", detail: "Earphones worth ₹700 on orders of ₹999 or more", min: 999, kind: "gift", amount: 700 },
  { code: "COOKER", title: "Free pressure cooker", detail: "Brand new cooker on orders of ₹1999 or more", min: 1999, kind: "gift", amount: 0 },
  { code: "FLAT50", title: "₹50 off", detail: "On food orders above ₹199", min: 199, kind: "flat", amount: 50 },
  { code: "SAVE10", title: "10% off", detail: "Up to ₹150 above ₹499", min: 499, kind: "percent", amount: 10, cap: 150 },
  { code: "FREESHIP", title: "Free delivery", detail: "On orders above ₹299", min: 299, kind: "ship", amount: 0 },
];

export const FREE_GIFTS = [
  { min: 499, title: "Tata tiffin box" },
  { min: 999, title: "Bluetooth earphones worth ₹700" },
  { min: 1999, title: "Brand new pressure cooker" },
];

export const POPULAR_SEARCHES = ["rosogolla", "biryani", "burger", "pizza", "sweets", "luchi", "fish", "combo"];

export function categoryBySlug(slug: string) {
  return CATEGORIES.find((item) => item.slug === slug);
}

export function productById(id: string, extra: Product[] = []) {
  return extra.find((item) => item.id === id) ?? PRODUCTS.find((item) => item.id === id);
}

export function allProducts(extra: Product[] = []) {
  return [...PRODUCTS, ...extra];
}

export function discountPercent(price: number, mrp: number) {
  if (mrp <= price) return 0;
  return Math.round((1 - price / mrp) * 100);
}

export function searchProducts(query: string, extra: Product[] = []) {
  const needle = query.trim().toLowerCase();
  if (needle.length < 1) return [];
  return allProducts(extra)
    .filter((product) => {
      const hay = `${product.title} ${product.brand} ${product.category} ${product.tags.join(" ")} ${product.description}`.toLowerCase();
      return hay.includes(needle);
    })
    .sort((a, b) => Number(b.tags.includes("food")) - Number(a.tags.includes("food")))
    .slice(0, 48);
}

export function choicesFor(product: Product) {
  if (product.category === "shoes") return { colors: ["Black", "White", "Brown"], sizes: ["6", "7", "8", "9", "10"] };
  if (["mens-fashion", "womens-fashion", "kids-fashion"].includes(product.category)) {
    return { colors: ["Black", "Navy", "White"], sizes: ["S", "M", "L", "XL"] };
  }
  if (product.category === "electronics" || product.category === "laptops") return { colors: ["Black", "Blue", "Silver"], sizes: [] as string[] };
  return { colors: [] as string[], sizes: [] as string[] };
}
