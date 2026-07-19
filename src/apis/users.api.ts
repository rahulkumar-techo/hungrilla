import { api } from "./client";

// ==========================================
//  TYPE DEFINITIONS & INTERFACES
// ==========================================

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export interface UpdateLocationPayload {
  id: string;
  body: {
    lat: number;
    lng: number;
    updatedAt: string; // ISO String format matches best with backend processing
  };
}

export interface AddressPayload {
  id: string; // User ID
  body: {
    title?: string;       // e.g., "Home", "Work"
    streetAddress: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
  };
}

export interface FavoritePayload {
  id: string; // User ID
  body: {
    restaurantId: string;
  };
}

// ==========================================
//  USERS API IMPLEMENTATION
// ==========================================

export const usersApi = {
  /**
   * @route   GET /api/users
   * @desc    Fetch all users in the system
   * @access  Private (Admin, Vendor)
   */
  async getAllUsers(): Promise<ApiResponse> {
    const response = await api.get<ApiResponse>("/users");
    return response.data;
  },

  /**
   * @route   PATCH /api/users/:id/location
   * @desc    Update a specific user's live coordinates (latitude/longitude)
   * @access  Private (Authenticated User, Self/Admin)
   */
  async updateLocation(payload: UpdateLocationPayload): Promise<ApiResponse> {
    const response = await api.patch<ApiResponse>(
      `/users/${payload.id}/location`,
      payload.body
    );
    return response.data;
  },

  /**
   * @route   GET /api/users/:id/addresses
   * @desc    Retrieve all saved addresses for a specific user
   * @access  Private (Authenticated User, Self/Admin)
   */
  async getUserAddresses(userId: string): Promise<ApiResponse> {
    const response = await api.get<ApiResponse>(`/users/${userId}/addresses`);
    return response.data;
  },

  /**
   * @route   POST /api/users/:id/addresses
   * @desc    Add a new address profile to a specific user's account
   * @access  Private (Authenticated User, Self/Admin)
   */
  async addUserAddress(payload: AddressPayload): Promise<ApiResponse> {
    const response = await api.post<ApiResponse>(
      `/users/${payload.id}/addresses`,
      payload.body
    );
    return response.data;
  },

  /**
   * @route   DELETE /api/users/:id/addresses/:addressId
   * @desc    Remove a specific saved address from a user's account
   * @access  Private (Authenticated User, Self/Admin)
   */
  async deleteUserAddress(userId: string, addressId: string): Promise<ApiResponse> {
    const response = await api.delete<ApiResponse>(
      `/users/${userId}/addresses/${addressId}`
    );
    return response.data;
  },

  /**
   * @route   GET /api/users/:id/favorites
   * @desc    Get list of all bookmarked/favorite restaurants for a user
   * @access  Private (Authenticated User, Self/Admin)
   */
  async getUserFavorites(userId: string): Promise<ApiResponse> {
    const response = await api.get<ApiResponse>(`/users/${userId}/favorites`);
    return response.data;
  },

  /**
   * @route   POST /api/users/:id/favorites
   * @desc    Add a restaurant to the user's favorites list
   * @access  Private (Authenticated User, Self/Admin)
   */
  async addUserFavorite(payload: FavoritePayload): Promise<ApiResponse> {
    const response = await api.post<ApiResponse>(
      `/users/${payload.id}/favorites`,
      payload.body
    );
    return response.data;
  },

  /**
   * @route   DELETE /api/users/:id/favorites/:restaurantId
   * @desc    Remove a restaurant from the user's favorites list
   * @access  Private (Authenticated User, Self/Admin)
   */
  async deleteUserFavorite(userId: string, restaurantId: string): Promise<ApiResponse> {
    const response = await api.delete<ApiResponse>(
      `/users/${userId}/favorites/${restaurantId}`
    );
    return response.data;
  },
};
