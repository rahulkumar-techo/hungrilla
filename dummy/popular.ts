/* ─── Types ─── */
export interface Product {
  id: string;
  categoryId: string;
  image: string;
  name: string;
  restaurant: string;
  price: number;
  rating: number;
}

/* ─── Data ─── */
export const products: Product[] = [
  // 🍕 Pizza
  {
    id: "1",
    categoryId: "1",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
    name: "Pepperoni Pizza",
    restaurant: "Pizza Hut",
    price: 299,
    rating: 4.8,
  },
  {
    id: "2",
    categoryId: "1",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
    name: "Margherita Pizza",
    restaurant: "Domino's",
    price: 249,
    rating: 4.7,
  },
  {
    id: "3",
    categoryId: "1",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002",
    name: "Farmhouse Pizza",
    restaurant: "Pizza Express",
    price: 349,
    rating: 4.9,
  },

  // 🍔 Burger
  {
    id: "4",
    categoryId: "2",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349",
    name: "Cheese Burger",
    restaurant: "Burger King",
    price: 189,
    rating: 4.7,
  },
  {
    id: "5",
    categoryId: "2",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    name: "Chicken Burger",
    restaurant: "McDonald's",
    price: 209,
    rating: 4.6,
  },
  {
    id: "6",
    categoryId: "2",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add",
    name: "Double Patty Burger",
    restaurant: "Burger Hub",
    price: 279,
    rating: 4.8,
  },

  // 🍣 Sushi
  {
    id: "7",
    categoryId: "3",
    image: "https://images.unsplash.com/photo-1553621042-f6e147245754",
    name: "Sushi Combo",
    restaurant: "Tokyo Sushi",
    price: 499,
    rating: 4.9,
  },
  {
    id: "8",
    categoryId: "3",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c",
    name: "Salmon Roll",
    restaurant: "Sushi House",
    price: 449,
    rating: 4.8,
  },
  {
    id: "9",
    categoryId: "3",
    image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252",
    name: "California Roll",
    restaurant: "Sakura",
    price: 429,
    rating: 4.7,
  },

  // 🌮 Taco
  {
    id: "10",
    categoryId: "4",
    image: "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85",
    name: "Chicken Taco",
    restaurant: "Taco Bell",
    price: 159,
    rating: 4.5,
  },
  {
    id: "11",
    categoryId: "4",
    image: "https://images.unsplash.com/photo-1613514785940-daed07799d9b",
    name: "Veg Taco",
    restaurant: "Mexican Fiesta",
    price: 149,
    rating: 4.4,
  },

  // 🍜 Noodles
  {
    id: "12",
    categoryId: "5",
    image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d",
    name: "Chicken Noodles",
    restaurant: "Noodle House",
    price: 249,
    rating: 4.6,
  },
  {
    id: "13",
    categoryId: "5",
    image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841",
    name: "Hakka Noodles",
    restaurant: "Chinese Wok",
    price: 199,
    rating: 4.5,
  },
  {
    id: "14",
    categoryId: "5",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246",
    name: "Ramen Bowl",
    restaurant: "Ramen House",
    price: 389,
    rating: 4.9,
  },

  // 🥗 Healthy
  {
    id: "15",
    categoryId: "6",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
    name: "Healthy Salad",
    restaurant: "Green Bowl",
    price: 249,
    rating: 4.8,
  },
  {
    id: "16",
    categoryId: "6",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
    name: "Avocado Bowl",
    restaurant: "Fresh Fit",
    price: 329,
    rating: 4.9,
  },

  // 🍰 Dessert
  {
    id: "17",
    categoryId: "7",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb",
    name: "Chocolate Cake",
    restaurant: "Sweet House",
    price: 179,
    rating: 4.8,
  },
  {
    id: "18",
    categoryId: "7",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777",
    name: "Cheesecake",
    restaurant: "Cake Studio",
    price: 229,
    rating: 4.9,
  },
  {
    id: "19",
    categoryId: "7",
    image: "https://images.unsplash.com/photo-1464306076886-da185f6a9d05",
    name: "Brownie",
    restaurant: "Dessert Hub",
    price: 149,
    rating: 4.7,
  },

  // ☕ Coffee
  {
    id: "20",
    categoryId: "8",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085",
    name: "Cappuccino",
    restaurant: "Starbucks",
    price: 199,
    rating: 4.9,
  },
  {
    id: "21",
    categoryId: "8",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93",
    name: "Latte",
    restaurant: "Coffee House",
    price: 189,
    rating: 4.8,
  },

  // 🥤 Drinks
  {
    id: "22",
    categoryId: "9",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e",
    name: "Mango Smoothie",
    restaurant: "Juice World",
    price: 169,
    rating: 4.7,
  },
  {
    id: "23",
    categoryId: "9",
    image: "https://images.unsplash.com/photo-1622597467836-f3285f2131b8",
    name: "Cold Coffee",
    restaurant: "Cafe Brew",
    price: 179,
    rating: 4.8,
  },
  {
    id: "24",
    categoryId: "9",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd",
    name: "Fresh Lemonade",
    restaurant: "Juicy Bar",
    price: 129,
    rating: 4.6,
  },
];

export default products;