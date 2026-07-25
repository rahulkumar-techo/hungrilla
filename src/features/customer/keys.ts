export const userKeys = {
    all: ["user"] as const,
    lists: () => [...userKeys.all, "list"] as const,
    details: () => [...userKeys.all, "detail"] as const,
    detail: (id: string) => [...userKeys.details(), id] as const,
    locations: () => [...userKeys.all, "location"] as const,
    location: (id: string) => [...userKeys.locations(), id] as const,
    addresses: (userId: string) => [...userKeys.detail(userId), "addresses"] as const,
    address: (userId: string, addressId: string) => [...userKeys.addresses(userId), addressId] as const,
    favorites: (userId: string) => [...userKeys.detail(userId), "favorites"] as const,
    favorite: (userId: string, restaurantId: string) => [...userKeys.favorites(userId), restaurantId] as const,
};
