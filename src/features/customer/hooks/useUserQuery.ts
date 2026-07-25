import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/apis/users.api";
import { userKeys } from "../keys";

/**
 * Fetch all users (Admin/Vendor use case)
 */
export function useAllUsers() {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: () => usersApi.getAllUsers(),
  });
}

/**
 * Fetch all saved addresses for a specific user
 */
export function useUserAddresses(userId: string) {
  return useQuery({
    queryKey: userKeys.addresses(userId),
    queryFn: () => usersApi.getUserAddresses(userId),
    enabled: !!userId, // Prevents executing if userId is empty
  });
}

/**
 * Get a user's favorite/bookmarked restaurants
 */
export function useUserFavorites(userId: string) {
  return useQuery({
    queryKey: userKeys.favorites(userId),
    queryFn: () => usersApi.getUserFavorites(userId),
    enabled: !!userId,
  });
}
