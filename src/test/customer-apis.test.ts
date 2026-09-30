import { api } from "@/apis/client";
import { checkoutApi } from "@/apis/checkout.api";
import { orderApi } from "@/features/order/api/order.api";
import { menuApi } from "@/apis/menus.api";
import { offerApi } from "@/features/offersAndCupons/api/offer.api";
import { paymentsApi } from "@/apis/payments.api";
import { usersApi } from "@/apis/users.api";
import { authApi } from "@/features/auth/api/authApi";
import { ReviewApi } from "@/features/review/api/review.api";
import { restaurantApi } from "@/features/restaurant/api/restaurant.api";
import { notificationService } from "@/features/notification/services/notification.service";
import { searchApi } from "@/features/search/api/search.api";

jest.mock("@/apis/client", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

describe("Customer Mobile App Endpoints Suite", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // 1. Calculate Checkout Bill & Cart Validation
  // ==========================================================================
  describe("Checkout APIs", () => {
    it("POST /checkout/calculate-bill should compute bill breakdown and taxes", async () => {
      const mockBillResponse = {
        success: true,
        bill: {
          itemTotal: 400,
          taxBreakdown: {
            cgstRate: 2.5,
            cgstAmount: 10,
            sgstRate: 2.5,
            sgstAmount: 10,
            totalTax: 20,
          },
          deliveryCharge: 30,
          packagingCharge: 15,
          platformFee: 5,
          surgeFee: 0,
          tip: 20,
          couponDiscount: 50,
          grandTotal: 440,
          totalSavings: 50,
        },
      };

      (api.post as jest.Mock).mockResolvedValueOnce({ data: mockBillResponse });

      const result = await checkoutApi.calculateBill({
        restaurantId: "rest-123",
        items: [{ id: 1, price: 200, quantity: 2 }],
        couponCode: "SAVE50",
        tip: 20,
      });

      expect(api.post).toHaveBeenCalledWith(
        "/checkout/calculate-bill",
        expect.objectContaining({ restaurantId: "rest-123", couponCode: "SAVE50" })
      );
      expect(result.bill.grandTotal).toBe(440);
      expect(result.bill.taxBreakdown.totalTax).toBe(20);
    });

    it("POST /checkout/cart-validate should verify real-time stock and items", async () => {
      const mockValidation = {
        isValid: true,
        isRestaurantOpen: true,
        unavailableItems: [],
        priceUpdates: [],
        message: "Cart is valid",
      };

      (api.post as jest.Mock).mockResolvedValueOnce({ data: mockValidation });

      const result = await checkoutApi.validateCart({
        restaurantId: "rest-123",
        items: [{ id: 1, quantity: 2 }],
      });

      expect(api.post).toHaveBeenCalledWith(
        "/checkout/cart-validate",
        expect.objectContaining({ restaurantId: "rest-123" })
      );
      expect(result.isValid).toBe(true);
    });
  });

  // ==========================================================================
  // 2. Order Lifecycle & Tracking
  // ==========================================================================
  describe("Order Lifecycle APIs", () => {
    it("GET /orders/:id should retrieve a single order for tracking", async () => {
      const mockOrder = { success: true, order: { id: "order-101", totalAmount: 450 } };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockOrder });

      const result = await orderApi.getOrder("order-101");
      expect(api.get).toHaveBeenCalledWith("/orders/order-101");
      expect(result.order).toEqual(expect.objectContaining({ id: "order-101" }));
    });

    it("POST /orders/:id/cancel should cancel order with refund trigger", async () => {
      const mockCancel = {
        success: true,
        data: {
          orderId: "order-101",
          status: "cancelled",
          refundTriggered: true,
          refundAmount: 450,
          message: "Order cancelled and refund initiated",
        },
      };
      (api.post as jest.Mock).mockResolvedValueOnce({ data: mockCancel });

      const result = await orderApi.cancelOrder("order-101", {
        reason: "Customer changed mind",
      });

      expect(api.post).toHaveBeenCalledWith("/orders/order-101/cancel", {
        reason: "Customer changed mind",
      });
      expect(result.data!.refundTriggered).toBe(true);
    });

    it("POST /orders/:id/reorder should verify 1-click reorder availability", async () => {
      const mockReorder = {
        success: true,
        data: {
          originalOrderId: "order-101",
          availableItems: [{ id: 1, name: "Burger", price: 150, quantity: 1 }],
          unavailableItems: [],
          canReorderDirectly: true,
        },
      };
      (api.post as jest.Mock).mockResolvedValueOnce({ data: mockReorder });

      const result = await orderApi.reorder("order-101");
      expect(api.post).toHaveBeenCalledWith("/orders/order-101/reorder");
      expect(result.data!.canReorderDirectly).toBe(true);
    });

    it("GET /orders/:id/invoice should retrieve tax-compliant invoice", async () => {
      const mockInvoice = {
        success: true,
        data: {
          invoiceNumber: "INV-2026-001",
          invoiceDate: "2026-09-14",
          orderId: "order-101",
          restaurant: { name: "Burger Bistro", address: "Main St", gstin: "27AA...", fssai: "12345" },
          grandTotal: 450,
        },
      };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockInvoice });

      const result = await orderApi.getOrderInvoice("order-101");
      expect(api.get).toHaveBeenCalledWith("/orders/order-101/invoice");
      expect(result.data!.invoiceNumber).toBe("INV-2026-001");
    });

    it("PATCH /orders/:id/instructions should update delivery instructions", async () => {
      (api.patch as jest.Mock).mockResolvedValueOnce({ data: { success: true } });

      const result = await orderApi.updateDeliveryInstructions("order-101", {
        deliveryInstructions: "Leave with security guard",
        contactless: true,
      });

      expect(api.patch).toHaveBeenCalledWith("/orders/order-101/instructions", {
        deliveryInstructions: "Leave with security guard",
        contactless: true,
      });
      expect(result.success).toBe(true);
    });

    it("GET /orders/:id/tracking-route should fetch live tracking route", async () => {
      const mockRoute = {
        success: true,
        data: {
          orderId: "order-101",
          partnerLocation: { lat: 12.9716, lng: 77.5946 },
          restaurantLocation: { lat: 12.9700, lng: 77.5900 },
          deliveryLocation: { lat: 12.9800, lng: 77.6000 },
        },
      };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockRoute });

      const result = await orderApi.getTrackingRoute<any>("order-101");
      expect(api.get).toHaveBeenCalledWith("/orders/order-101/tracking-route");
      expect(result.data.orderId).toBe("order-101");
    });
  });

  // ==========================================================================
  // 3. Menu Item Customization & Variants
  // ==========================================================================
  describe("Menu Variants API", () => {
    it("GET /menu/:id/variants should retrieve sizes, crusts, and paid add-ons", async () => {
      const mockVariants = {
        menuId: 5,
        name: "Farmhouse Pizza",
        basePrice: 299,
        sizes: [{ id: "sz-reg", name: "Regular", price: 299 }],
        crusts: [{ id: "cr-cheese", name: "Cheese Burst", price: 75 }],
        addonGroups: [{ id: "add-grp-1", title: "Extra Cheese", addons: [] }],
      };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockVariants });

      const result = await menuApi.getMenuVariants(5);
      expect(api.get).toHaveBeenCalledWith("/menu/5/variants");
      expect(result.sizes).toHaveLength(1);
      expect(result.crusts?.[0].name).toBe("Cheese Burst");
    });
  });

  // ==========================================================================
  // 4. Coupons & Offers
  // ==========================================================================
  describe("Offers & Coupons API", () => {
    it("GET /offers/active should retrieve public active offers", async () => {
      const mockOffers = [{ id: "off-1", code: "WELCOME50", discountPercent: 50, maxDiscount: 100, minOrderAmount: 200 }];
      (api.get as jest.Mock).mockResolvedValueOnce({ data: { offers: mockOffers } });

      const result = await offerApi.activeOffers();
      expect(api.get).toHaveBeenCalledWith("/offers/active");
      expect(result).toHaveLength(1);
      expect(result[0].code).toBe("WELCOME50");
    });

    it("POST /coupons/validate and POST /coupons/apply should validate coupons", async () => {
      const mockValidateRes = { valid: true, discountAmount: 50, finalTotal: 250, message: "Applied" };
      (api.post as jest.Mock).mockResolvedValue({ data: mockValidateRes });

      const validateRes = await offerApi.validateCoupon({ code: "WELCOME50", cartTotal: 300 });
      expect(api.post).toHaveBeenCalledWith("/coupons/validate", { code: "WELCOME50", cartTotal: 300 });
      expect(validateRes.valid).toBe(true);

      const applyRes = await offerApi.applyCoupon({ code: "WELCOME50", cartTotal: 300 });
      expect(api.post).toHaveBeenCalledWith("/coupons/apply", { code: "WELCOME50", cartTotal: 300 });
      expect(applyRes.discountAmount).toBe(50);
    });
  });

  // ==========================================================================
  // 5. Payment Gateway & Refund
  // ==========================================================================
  describe("Payment APIs", () => {
    it("GET /payments/methods should return UPI, Card, Netbanking, COD", async () => {
      const mockPaymentMethods = {
        success: true,
        methods: [
          { id: "upi", name: "UPI", type: "upi", isEnabled: true },
          { id: "card", name: "Cards", type: "card", isEnabled: true },
          { id: "cod", name: "Cash on Delivery", type: "cod", isEnabled: true },
        ],
      };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockPaymentMethods });

      const result = await paymentsApi.getPaymentMethods();
      expect(api.get).toHaveBeenCalledWith("/payments/methods");
      expect(result.methods).toHaveLength(3);
    });

    it("POST /payments/razorpay/refund should process refund via Razorpay", async () => {
      const mockRefund = {
        success: true,
        refundId: "rfn_12345",
        paymentId: "pay_67890",
        orderId: "order-101",
        amount: 350,
        currency: "INR",
        status: "processed",
        createdAt: "2026-09-14",
        message: "Refund processed successfully",
      };
      (api.post as jest.Mock).mockResolvedValueOnce({ data: mockRefund });

      const result = await paymentsApi.processRazorpayRefund({
        orderId: "order-101",
        paymentId: "pay_67890",
        amount: 350,
        reason: "Cancelled by customer",
      });

      expect(api.post).toHaveBeenCalledWith(
        "/payments/razorpay/refund",
        expect.objectContaining({ orderId: "order-101", paymentId: "pay_67890" })
      );
      expect(result.status).toBe("processed");
    });
  });

  // ==========================================================================
  // 6. Addresses & Compliance
  // ==========================================================================
  describe("Addresses & User Compliance APIs", () => {
    it("PATCH /users/:userId/addresses/:addressId should update an existing address", async () => {
      (api.patch as jest.Mock).mockResolvedValueOnce({
        data: { success: true, message: "Updated", data: { id: "addr-1", city: "Mumbai" } },
      });

      const result = await usersApi.updateUserAddress("user-1", "addr-1", { city: "Mumbai" });
      expect(api.patch).toHaveBeenCalledWith("/users/user-1/addresses/addr-1", { city: "Mumbai" });
      expect(result.success).toBe(true);
    });

    it("PATCH /users/:userId/addresses/:addressId/default should set primary address", async () => {
      (api.patch as jest.Mock).mockResolvedValueOnce({
        data: { success: true, message: "Set as default", data: { id: "addr-1", isDefault: true } },
      });

      const result = await usersApi.setDefaultAddress("user-1", "addr-1");
      expect(api.patch).toHaveBeenCalledWith("/users/user-1/addresses/addr-1/default");
      expect(result.success).toBe(true);
    });

    it("DELETE /users/:id/account should wipe PII for compliance", async () => {
      (api.delete as jest.Mock).mockResolvedValueOnce({
        data: { success: true, data: { deleted: true, piiWiped: true } },
      });

      const result = await usersApi.deleteAccount("user-1", { reason: "Deleting account" });
      expect(api.delete).toHaveBeenCalledWith("/users/user-1/account", {
        data: { reason: "Deleting account" },
      });
      expect(result.data!.piiWiped).toBe(true);
    });
  });

  // ==========================================================================
  // ==========================================================================
  // 8. Customer Reviews & Ratings
  // ==========================================================================
  describe("Reviews APIs", () => {
    it("POST /reviews should submit customer review", async () => {
      const mockRes = { success: true, review: { id: "rev-1", rating: 5 } };
      (api.post as jest.Mock).mockResolvedValueOnce({ data: mockRes });

      const result = await ReviewApi.submitReview({
        orderId: "order-101",
        restaurantId: "rest-1",
        rating: 5,
        reviewText: "Amazing food!",
      });

      expect(api.post).toHaveBeenCalledWith("/reviews", expect.objectContaining({ orderId: "order-101", rating: 5 }));
      expect(result.success).toBe(true);
    });

    it("GET /restaurants/:id/reviews should fetch public restaurant reviews", async () => {
      const mockRes = { reviews: [{ id: "rev-1", rating: 5 }] };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockRes });

      const result = await ReviewApi.getRestaurantReviews("rest-1");
      expect(api.get).toHaveBeenCalledWith("/restaurants/rest-1/reviews");
      expect(result.reviews).toHaveLength(1);
    });
  });

  // ==========================================================================
  // 9. Restaurant APIs
  // ==========================================================================
  describe("Restaurant APIs", () => {
    it("GET /restaurants/:id should fetch restaurant details", async () => {
      const mockRes = { restaurant: { id: "rest-1", name: "Spice Kitchen" } };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockRes });

      const result = await restaurantApi.getRestaurantDetails("rest-1");
      expect(api.get).toHaveBeenCalledWith("/restaurants/rest-1");
      expect(result.restaurant.name).toBe("Spice Kitchen");
    });

    it("GET /menu/branch/:id should fetch branch menus", async () => {
      const mockRes = { items: [{ id: 1, name: "Biryani" }] };
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockRes });

      const result = await restaurantApi.getResaurantBasedMenus("rest-1");
      expect(api.get).toHaveBeenCalledWith("/menu/branch/rest-1");
      expect(result.items).toHaveLength(1);
    });
  });

  // ==========================================================================
  // 10. Notifications APIs
  // ==========================================================================
  describe("Notifications APIs", () => {
    it("GET /notifications should fetch customer notification inbox", async () => {
      const mockNotifs = [{ id: "notif-1", title: "Order Delivered" }];
      (api.get as jest.Mock).mockResolvedValueOnce({ data: mockNotifs });

      const result = await notificationService.getNotifications();
      expect(api.get).toHaveBeenCalledWith("/notifications");
      expect(result).toEqual(mockNotifs);
    });

    it("GET /notifications/unread-count should fetch unread count", async () => {
      (api.get as jest.Mock).mockResolvedValueOnce({ data: { unreadCount: 3 } });

      const count = await notificationService.getUnreadCount();
      expect(api.get).toHaveBeenCalledWith("/notifications/unread-count");
      expect(count).toBe(3);
    });
  });

  // ==========================================================================
  // 11. Search & Discovery APIs
  // ==========================================================================
  describe("Search APIs", () => {
    it("GET /restaurants should search restaurants with filters", async () => {
      const mockRestaurants = [{ id: "rest-1", name: "Burger King" }];
      (api.get as jest.Mock).mockResolvedValueOnce({ data: { restaurants: mockRestaurants } });

      const result = await searchApi.searchRestaurants({ isOpen: true });
      expect(api.get).toHaveBeenCalledWith("/restaurants", expect.anything());
      expect(result).toHaveLength(1);
    });
  });
});
