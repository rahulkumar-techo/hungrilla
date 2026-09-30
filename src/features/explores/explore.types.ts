// explore.types.ts

export interface Restaurant {
  id: string;
  vendorId?: string | null;
  name: string;
  description?: string | null;
  logo?: string | null;
  coverImage?: string | null;
  address?: string | null;
  cityId?: string | null;
  areaId?: string | null;
  pinCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  avgRating?: number | null;
  totalRatings?: number | null;
  cuisineTypes?: string[] | string | null;
  openingTime?: string | null;
  closingTime?: string | null;
  isOpen?: boolean | null;
  isActive?: boolean | null;
  minOrderAmount?: number | null;
  avgDeliveryTime?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;

  // Legacy/fallback aliases
  cuisine?: string;
  rating?: number;
  deliveryTimeMinutes?: number;
  costForTwo?: number;
  city?: string;
  bannerImage?: string;
}

export interface GetRestaurantsParams {
  cityId?: string | number;
  isOpen?: boolean;
}

export interface RestaurantsResponse {
  restaurants: Restaurant[];
}