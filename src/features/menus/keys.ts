export const menuKeys = {
  all: ["menus"] as const,

  categories: () => [...menuKeys.all, "categories"] as const,

  lists: () => [...menuKeys.all, "list"] as const,

  list: (restaurantId: string) =>
    [...menuKeys.lists(), restaurantId] as const,

  details: () => [...menuKeys.all, "detail"] as const,

  detail: (id: number) =>
    [...menuKeys.details(), id] as const,
};