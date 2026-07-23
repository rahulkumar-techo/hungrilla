import { api } from "./client";
import {
  CreateMenuDto,
  Menu,
  MenuCategories,
  MenuCategoriesResponse,
  MenusResponse,
  UpdateMenuDto,
} from "@/features/menus/types";

export const menuApi = {
  async getMenus() {
    const { data } = await api.get<MenusResponse>("/menu");
    return data?.items ?? [];
  },

  async getMenu(id: number) {
    const { data } = await api.get(`/menu/${id}`);
    return data.item;
  },
  async getMenuCategories(): Promise<MenuCategories[]> {
    const { data } = await api.get<MenuCategoriesResponse>(`/categories`);
    return data?.categories ?? [];
  },

  async createMenu(payload: CreateMenuDto) {
    const { data } = await api.post<Menu>("/menu", payload);
    return data;
  },

  async updateMenu(id: number, payload: UpdateMenuDto) {
    const { data } = await api.patch<Menu>(`/menu/${id}`, payload);
    return data;
  },

  async deleteMenu(id: number) {
    await api.delete(`/menu/${id}`);
  },
};
