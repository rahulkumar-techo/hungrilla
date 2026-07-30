// explore.types.ts

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTimeMinutes: number;
  costForTwo: number;
  address: string;
  city: string;
  isOpen: boolean;
  bannerImage: string;
}

export interface GetRestaurantsParams {
  cityId?: string | number;
  isOpen?: boolean;
}

export interface RestaurantsResponse {
  restaurants: Restaurant[];
}