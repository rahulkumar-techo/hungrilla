import { api } from "./client";
import {
  CreateMenuDto,
  Menu,
  MenuCategories,
  MenuCategoriesResponse,
  MenusResponse,
  MenuVariantsResponse,
  UpdateMenuDto,
} from "@/features/menus/types";

// ============================================================================
// MENU & VARIANTS API CLIENT
// ============================================================================

export const menuApi = {
  /**
   * @route   GET /api/menu
   * @desc    Retrieve all menu items
   * @access  Public
   */
  async getMenus(): Promise<Menu[]> {
    const { data } = await api.get<MenusResponse>("/menu");
    return data?.items ?? [];
  },

  /**
   * @route   GET /api/menu/:id
   * @desc    Retrieve single menu item details
   * @access  Public
   */
  async getMenu(id: number | string): Promise<Menu> {
    const { data } = await api.get<any>(`/menu/${id}`);
    return data?.item ?? data?.data ?? data;
  },

  /**
   * @route   GET /api/menu/:id/variants
   * @desc    Retrieve item sizes, crust/base variants, and paid add-ons
   * @access  Public
   */
  async getMenuVariants(id: number | string): Promise<MenuVariantsResponse> {
    try {
      const { data } = await api.get<any>(`/menu/${id}/variants`);
      return data?.data ?? data ?? { menuId: id, name: "", basePrice: 0, sizes: [], crusts: [], addonGroups: [] };
    } catch {
      return { menuId: id, name: "", basePrice: 0, sizes: [], crusts: [], addonGroups: [] };
    }
  },

  /**
   * @route   GET /api/categories
   * @desc    Retrieve all menu categories
   * @access  Public
   */
  async getMenuCategories(): Promise<MenuCategories[]> {
    const { data } = await api.get<MenuCategoriesResponse>("/categories");
    return data?.categories ?? [];
  },

  /**
   * @route   POST /api/menu
   * @desc    Create a new menu item
   * @access  Private (Vendor/Admin)
   */
  async createMenu(payload: CreateMenuDto): Promise<Menu> {
    const { data } = await api.post<Menu>("/menu", payload);
    return data;
  },

  /**
   * @route   PATCH /api/menu/:id
   * @desc    Update existing menu item
   * @access  Private (Vendor/Admin)
   */
  async updateMenu(id: number | string, payload: UpdateMenuDto): Promise<Menu> {
    const { data } = await api.patch<Menu>(`/menu/${id}`, payload);
    return data;
  },

  /**
   * @route   DELETE /api/menu/:id
   * @desc    Remove a menu item
   * @access  Private (Vendor/Admin)
   */
  async deleteMenu(id: number | string): Promise<void> {
    await api.delete(`/menu/${id}`);
  },
};
