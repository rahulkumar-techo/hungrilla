export const restaurantKeys = {
    all: ["restaurants"] as const,
    details: (id: string) => [...restaurantKeys.all, "detail", id] as const,
};
