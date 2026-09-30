export type VegType = "Veg" | "NonVeg";

export type MenuCategory =
  | "Pizza"
  | "Burger"
  | "Rolls"
  | "Beverages"
  | "Desserts"
  | "Combos"
  | "Starters"
  | (string & {});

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
  restaurantId: string;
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

export interface MenuCategories {
  id: number;
  name: string;
  createdAt?: string;
  image?: string;
  emoji?: string;
  count?: string | number;
}

export interface MenuCategoriesResponse {
  categories: MenuCategories[];
}

export type UpdateMenuDto = Partial<CreateMenuDto>;

// ============================================================================
// MENU ITEM VARIANTS & CUSTOMIZATIONS
// ============================================================================

export interface MenuSizeVariant {
  id: string;
  name: string; // e.g., "Regular", "Medium", "Large"
  price: number;
  isDefault?: boolean;
  calories?: number;
  servingSize?: string;
}

export interface MenuBaseVariant {
  id: string;
  name: string; // e.g., "Thin Crust", "Cheese Burst", "Pan"
  price: number;
  isDefault?: boolean;
  description?: string;
}

export interface MenuAddon {
  id: string;
  name: string; // e.g., "Extra Cheese", "Jalapenos"
  price: number;
  vegOrNonVeg?: VegType;
  isAvailable?: boolean;
}

export interface MenuAddonGroup {
  id: string;
  title: string; // e.g., "Choose Add-ons", "Cheese Options"
  minSelect: number;
  maxSelect: number;
  isRequired: boolean;
  addons: MenuAddon[];
}

export interface RawVariantItem {
  id?: string | number;
  variantId?: string | number;
  name?: string;
  title?: string;
  price?: number;
  basePrice?: number;
  isDefault?: boolean;
}

export interface RawAddonItem {
  id?: string | number;
  addonId?: string | number;
  name?: string;
  title?: string;
  price?: number;
  isAvailable?: boolean;
}

export interface MenuVariantsResponse {
  menuItemId?: number | string;
  menuId?: number | string;
  name?: string;
  basePrice?: number;
  variants?: RawVariantItem[];
  addons?: RawAddonItem[];
  sizes?: MenuSizeVariant[];
  crusts?: MenuBaseVariant[];
  addonGroups?: MenuAddonGroup[];
}

