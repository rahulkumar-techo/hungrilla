import { api } from "./client";

// ============================================================================
//  TYPE DEFINITIONS & INTERFACES - USERS & ADDRESSES
// ============================================================================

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
    updatedAt: string;
  };
}

export interface AddressPayload {
  id: string;
  body: {
    label: string;
    addressLine: string;
    city: string;
    pinCode: string;
    lat: number;
    lng: number;
    isDefault: boolean;
  };
}

export interface UpdateAddressPayload {
  label?: string;
  addressLine?: string;
  city?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
}

export interface FavoritePayload {
  id: string;
  body: {
    restaurantId: string;
  };
}

export interface Address {
  id: string;
  label: string;
  addressLine: string;
  city: string;
  pinCode: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface AddressResponse {
  addresses: Address[];
}

export interface DeleteAccountRequest {
  reason?: string;
  feedback?: string;
  confirmPassword?: string;
}

export interface DeleteAccountResponse {
  deleted: boolean;
  piiWiped: boolean;
  deletedAt: string;
  message: string;
}

// ============================================================================
//  USERS API IMPLEMENTATION
// ============================================================================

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
  async getUserAddresses(userId: string): Promise<AddressResponse> {
    const response = await api.get<AddressResponse>(`/users/${userId}/addresses`);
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
   * @route   PATCH /api/users/:userId/addresses/:addressId
   * @desc    Update an existing saved address
   * @access  Private (Authenticated User, Self/Admin)
   */
  async updateUserAddress(
    userId: string,
    addressId: string,
    body: UpdateAddressPayload
  ): Promise<ApiResponse<Address>> {
    const response = await api.patch<ApiResponse<Address>>(
      `/users/${userId}/addresses/${addressId}`,
      body
    );
    return response.data;
  },

  /**
   * @route   PATCH /api/users/:userId/addresses/:addressId/default
   * @desc    Set a saved address as the user's primary/default delivery address
   * @access  Private (Authenticated User, Self/Admin)
   */
  async setDefaultAddress(
    userId: string,
    addressId: string
  ): Promise<ApiResponse<Address>> {
    const response = await api.patch<ApiResponse<Address>>(
      `/users/${userId}/addresses/${addressId}/default`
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
   * @route   DELETE /api/users/:id/account
   * @desc    Mandatory self account deletion compliant with App Store & Google Play policies (PII wipeout)
   * @access  Private (Authenticated User - Self)
   */
  async deleteAccount(
    userId: string,
    payload?: DeleteAccountRequest
  ): Promise<ApiResponse<DeleteAccountResponse>> {
    const response = await api.delete<ApiResponse<DeleteAccountResponse>>(
      `/users/${userId}/account`,
      { data: payload }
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
