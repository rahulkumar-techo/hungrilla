export const searchKeys = {
  all: ["search"] as const,
  restaurants: (params?: { cityId: string; isOpen?: boolean }) =>
    [...searchKeys.all, "restaurants", params] as const,
  menu: (branchId: string) => [...searchKeys.all, "menu", branchId] as const,
  items: (query: string, branchId?: string) =>
    [...searchKeys.all, "items", query, branchId] as const,
};
