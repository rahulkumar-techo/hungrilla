export type VegType = "Veg" | "NonVeg";

export type MenuCategory =
  | "Pizza"
  | "Burger"
  | "Rolls"
  | "Beverages"
  | "Desserts"
  | "Combos"
  | "Starters";

export interface Menu {
  id: number;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  rating: number;
  image: string;
  vegOrNonVeg: VegType;
  stock: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MenusResponse {
  items: Menu[];
}

export interface CreateMenuDto {
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  image: string;
  vegOrNonVeg: VegType;
  stock: number;
  isAvailable: boolean;
}

export interface UpdateMenuDto extends Partial<CreateMenuDto> {}