export interface RestaurantDetails {
    id: string;
    vendorId: string;
    name: string;
    description: string;
    logo: string | null;
    coverImage: string | null;
    address: string;
    cityId: string | null;
    areaId: string | null;
    pinCode: string;
    latitude: number | null;
    longitude: number | null;
    phone: string;
    avgRating: number;
    totalRatings: number;
    cuisineTypes: string[];
    openingTime: string;
    closingTime: string;
    isOpen: boolean;
    isActive: boolean;
    minOrderAmount: number;
    avgDeliveryTime: number;
    createdAt: string;
    updatedAt: string;
}

export interface RestaurantDetailsResponse {
    restaurant: RestaurantDetails;
}

// 

export interface RestaurantMenu {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  rating: number;
  image: string;
  vegOrNonVeg: "Veg" | "Non-Veg";
  stock: number;
  isAvailable: boolean;
  restaurantId: string;
  approvalStatus: string;
  approvalNotes: string | null;
  submittedAt: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantMenusSectionProps {
  items: RestaurantMenu[];
} 