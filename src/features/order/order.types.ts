// order.types.ts

// =========================
// Generic API Response
// =========================

export interface ApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
  order?: T;
  orders?: T;
}

// =========================
// Enums
// =========================

export type PaymentMethod = "cod" | "online";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "ready"
  | "picked_up"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export type VegOrNonVeg = "Veg" | "Non-Veg";

// =========================
// Shared Models
// =========================

export interface OrderLocation {
  lat: number;
  lng: number;
}

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

// =========================
// Menu Models
// =========================

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  rating: number;
  image: string;
  vegOrNonVeg: VegOrNonVeg;
  stock: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetMenuResponse {
  items: MenuItem[];
}

// =========================
// Order Models
// =========================

export interface Order {
  id: string;
  userId: string;

  customerName: string;
  customerPhone: string;
  customerLocation: OrderLocation;

  items: OrderItem[];

  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;

  deliveryAddress: string;
  pinCode: string;

  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;

  couponCode?: string;
  discountAmount?: number;

  createdAt: string;
  updatedAt: string;
}

// Lightweight summary shape (e.g. for list views)
export interface OrderResponse {
  id: string;
  userId: string;
  customerName: string;
  items: MenuItem[];
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
}

// =========================
// Request Payloads
// =========================

export interface CreateOrderRequest {
  id:string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerLocation: OrderLocation;

  items: OrderItem[];

  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;

  deliveryAddress: string;
  pinCode: string;

  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;

  couponCode?: string;
  discountAmount?: number;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface UpdatePaymentStatusRequest {
  status: PaymentStatus;
}

export interface AssignOrderRequest {
  partnerId: string;
  partnerName: string;
}

export interface UnassignOrderRequest {
  partnerId: string;
}

export interface UpdateOrderLocationRequest extends OrderLocation {
  updatedAt: string;
}

export interface ConfirmDeliveryRequest {
  code: string;
}

// <=====================================================>
//  USER QUERY RESPONSE 
// <=====================================================>
export interface UserOrderQueryResponse {
  orders: UserOrderQueryOrder[];
}

export interface UserOrderQueryOrder {
  id: string;
  userId: string;

  customerName: string;
  customerPhone: string;
  customerLocation: OrderLocation;

  items: OrderItem[];

  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;

  deliveryAddress: string;
  pinCode: string;

  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;

  restaurantId: string | null;

  createdAt: string;
  updatedAt: string;

  deliveryPartnerId: string | null;
  deliveryPartnerName: string | null;
  deliveryPartnerPhone?: string | null;
  partnerCurrentLocation: OrderLocation | null;

  deliveryVerificationCode: string | null;
  deliveryVerificationRequestedAt: string | null;
  deliveryVerificationVerifiedAt: string | null;

  estimatedReadyAt: string | null;
  preparingStartedAt: string | null;

  etaExtensionsCount: number;
}