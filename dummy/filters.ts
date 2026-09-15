/**
 * Truthful, Workable Filters for Dishes & Restaurants in Hungrilla
 * Mapped 1:1 with real model fields: rating, price, veg/non-veg status, and sort orders.
 */
export const FILTERS = [
  {
    title: "Sort By",
    items: ["Top Rated", "Price: Low to High", "Price: High to Low"],
  },
  {
    title: "Customer Rating",
    items: ["⭐ 4.5+", "⭐ 4.0+", "⭐ 3.5+"],
  },
  {
    title: "Price per Item",
    items: ["Under ₹150", "₹150 - ₹300", "Above ₹300"],
  },
  {
    title: "Dietary Preference",
    items: ["Veg Only", "Non-Veg"],
  },
];