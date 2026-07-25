import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AddressPayload, FavoritePayload, UpdateLocationPayload, usersApi } from "@/apis/users.api";
import { userKeys } from "../keys";

/**
 * Update user live coordinates
 */
export function useUpdateLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateLocationPayload) => usersApi.updateLocation(payload),
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({ queryKey: userKeys.location(payload.id) });
    },
  });
}

/**
 * Add a new address to a user profile
 */
export function useAddUserAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddressPayload) => usersApi.addUserAddress(payload),
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({ queryKey: userKeys.addresses(payload.id) });
    },
  });
}

/**
 * Update an existing address
 */
export function useUpdateUserAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, addressId, body }: { userId: string; addressId: string; body: AddressPayload["body"] }) =>
      usersApi.updateUserAddress(userId, addressId, body),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: userKeys.addresses(variables.userId) });
    },
  });
}

/**
 * Delete a saved address from a user account
 */
export function useDeleteUserAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, addressId }: { userId: string; addressId: string }) =>
      usersApi.deleteUserAddress(userId, addressId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: userKeys.addresses(variables.userId) });
    },
  });
}

/**
 * Add a restaurant to the user's favorites
 */
export function useAddUserFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FavoritePayload) => usersApi.addUserFavorite(payload),
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({ queryKey: userKeys.favorites(payload.id) });
    },
  });
}

/**
 * Remove a restaurant from the user's favorites
 */
export function useDeleteUserFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, restaurantId }: { userId: string; restaurantId: string }) =>
      usersApi.deleteUserFavorite(userId, restaurantId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: userKeys.favorites(variables.userId) });
    },
  });
}
