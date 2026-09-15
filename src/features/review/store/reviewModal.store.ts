import { create } from "zustand";

export interface ReviewOrderData {
  orderId: string;
  restaurantId: string;
  restaurantName?: string;
  orderStatus?: string;
}

interface ReviewModalState {
  isOpen: boolean;
  orderData: ReviewOrderData | null;
  promptedOrderIds: Record<string, boolean>;
  openReviewModal: (data: ReviewOrderData) => void;
  closeReviewModal: () => void;
  markOrderPrompted: (orderId: string) => void;
  hasBeenPrompted: (orderId: string) => boolean;
}

export const useReviewModalStore = create<ReviewModalState>((set, get) => ({
  isOpen: false,
  orderData: null,
  promptedOrderIds: {},

  openReviewModal: (data: ReviewOrderData) => {
    if (!data?.orderId) return;
    set({
      isOpen: true,
      orderData: data,
      promptedOrderIds: {
        ...get().promptedOrderIds,
        [data.orderId]: true,
      },
    });
  },

  closeReviewModal: () => {
    set({ isOpen: false, orderData: null });
  },

  markOrderPrompted: (orderId: string) => {
    set({
      promptedOrderIds: {
        ...get().promptedOrderIds,
        [orderId]: true,
      },
    });
  },

  hasBeenPrompted: (orderId: string) => {
    return !!get().promptedOrderIds[orderId];
  },
}));
