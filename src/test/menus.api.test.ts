/* eslint-disable no-var */

import { menuApi } from "@/apis/menus.api";

var mockApi: any;

jest.mock("@/apis/client", () => {
  mockApi = {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  };
  return { api: mockApi };
});

const menu = {
  id: 7,
  name: "Veg Burger",
  description: "Loaded burger",
  price: 149,
  category: "Burger",
  rating: 4.5,
  image: "https://example.com/burger.jpg",
  vegOrNonVeg: "Veg",
  stock: 10,
  isAvailable: true,
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("menuApi", () => {
  it("returns menu list items from getMenus", async () => {
    mockApi.get.mockResolvedValueOnce({ data: { items: [menu] } });

    await expect(menuApi.getMenus()).resolves.toEqual([menu]);
    expect(mockApi.get).toHaveBeenCalledWith("/menu");
  });

  it("returns an empty list when getMenus payload is missing", async () => {
    mockApi.get.mockResolvedValueOnce({ data: undefined });

    await expect(menuApi.getMenus()).resolves.toEqual([]);
  });

  it("unwraps item from getMenu", async () => {
    mockApi.get.mockResolvedValueOnce({ data: { item: menu } });

    await expect(menuApi.getMenu(7)).resolves.toEqual(menu);
    expect(mockApi.get).toHaveBeenCalledWith("/menu/7");
  });

  it("delegates create, update, and delete calls", async () => {
    const createPayload = {
      name: menu.name,
      description: menu.description,
      price: menu.price,
      category: "Burger" as const,
      image: menu.image,
      vegOrNonVeg: "Veg" as const,
      stock: menu.stock,
      isAvailable: true,
    };
    const updatePayload = { price: 159 };

    mockApi.post.mockResolvedValueOnce({ data: menu });
    mockApi.patch.mockResolvedValueOnce({
      data: { ...menu, price: updatePayload.price },
    });
    mockApi.delete.mockResolvedValueOnce({ data: undefined });

    await expect(menuApi.createMenu(createPayload)).resolves.toEqual(menu);
    expect(mockApi.post).toHaveBeenCalledWith("/menu", createPayload);

    await expect(menuApi.updateMenu(7, updatePayload)).resolves.toMatchObject(
      updatePayload
    );
    expect(mockApi.patch).toHaveBeenCalledWith("/menu/7", updatePayload);

    await expect(menuApi.deleteMenu(7)).resolves.toBeUndefined();
    expect(mockApi.delete).toHaveBeenCalledWith("/menu/7");
  });

  it("returns variants data from getMenuVariants", async () => {
    const mockVariants = {
      menuItemId: 13,
      name: "Pizza Combo",
      basePrice: 350,
      variants: [],
      addons: [],
    };
    mockApi.get.mockResolvedValueOnce({ data: { success: true, data: mockVariants } });

    await expect(menuApi.getMenuVariants(13)).resolves.toEqual(mockVariants);
    expect(mockApi.get).toHaveBeenCalledWith("/menu/13/variants");
  });
});

