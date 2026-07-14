export interface Restaurant {
  id: string;
  image: string;
  name: string;
  restaurant: string;
  price: number;
  rating: number;
}

export const featuredRestaurants: Restaurant[] = [
  {
    id: "1",
    name: "Chicken Burger",
    restaurant: "Burger House",
    image: "https://picsum.photos/400/400?random=1",
    price: 149,
    rating: 4.8,
  },
  {
    id: "2",
    name: "Margherita Pizza",
    restaurant: "Pizza Palace",
    image: "https://picsum.photos/400/400?random=2",
    price: 299,
    rating: 4.7,
  },
  {
    id: "3",
    name: "Chicken Biryani",
    restaurant: "Biryani Hub",
    image: "https://picsum.photos/400/400?random=3",
    price: 249,
    rating: 4.9,
  },
  {
    id: "4",
    name: "Veg Momos",
    restaurant: "Momo Point",
    image: "https://picsum.photos/400/400?random=4",
    price: 129,
    rating: 4.6,
  },
  {
    id: "5",
    name: "Paneer Tikka",
    restaurant: "Tandoor Express",
    image: "https://picsum.photos/400/400?random=5",
    price: 279,
    rating: 4.8,
  },
  {
    id: "6",
    name: "Masala Dosa",
    restaurant: "South Kitchen",
    image: "https://picsum.photos/400/400?random=6",
    price: 169,
    rating: 4.7,
  },
  {
    id: "7",
    name: "Cheese Sandwich",
    restaurant: "Cafe Corner",
    image: "https://picsum.photos/400/400?random=7",
    price: 139,
    rating: 4.5,
  },
  {
    id: "8",
    name: "Chocolate Cake",
    restaurant: "Sweet Treats",
    image: "https://picsum.photos/400/400?random=8",
    price: 199,
    rating: 4.9,
  },
];