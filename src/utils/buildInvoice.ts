import type { UserOrderQueryOrder } from "@/features/order/order.types";
import type { Invoice } from "@/hooks/useInvoiceGenerator";

const BUSINESS = {
  fssai: "12345678901234",
  gstin: "10ABCDE1234F1Z5",
  defaultRestaurantName: "Hungrilla Kitchen",
  defaultRestaurantAddress: "Main Street, Food Court, Downtown",
};

// Maps the API order model (UserOrderQueryOrder) into the Invoice shape
// consumed by <Invoice /> and the invoice PDF generator.
export const buildInvoice = (order: UserOrderQueryOrder): Invoice => {
  const created = order.createdAt ? new Date(order.createdAt) : null;
  const date = created
    ? created.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";
  const time = created
    ? created.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const paymentStatus =
    order.paymentStatus === "paid"
      ? "Paid"
      : order.paymentStatus === "pending"
        ? "Pending"
        : "Failed";

  const rawItems = Array.isArray(order?.items)
    ? order.items
    : Array.isArray((order as any)?.orderItems)
    ? (order as any).orderItems
    : [];

  const items = rawItems.map((item: any, idx: number) => {
    const qty = Number(item?.quantity ?? 1);
    const price = Number(item?.price ?? item?.itemPrice ?? 0);
    return {
      id: item?.id ? String(item.id) : `inv-item-${idx}`,
      name: item?.name || item?.itemName || `Item #${idx + 1}`,
      quantity: qty,
      amount: price * qty,
    };
  });

  const subtotal = Number(order.subtotal ?? (order as any).subTotal ?? 0);
  const deliveryCharge = Number(
    order.deliveryCharge ?? (order as any).deliveryFee ?? 0
  );
  const totalAmount = Number(
    order.totalAmount ??
      (order as any).grandTotal ??
      subtotal + deliveryCharge
  );

  const formatAddress = (addr: any) => {
    if (!addr) return "Delivery Address";
    if (typeof addr === "string") return addr;
    if (typeof addr === "object") {
      return addr.addressLine || addr.address || addr.city || "Delivery Address";
    }
    return String(addr);
  };

  // Customer coordinates extraction
  const rawCustomerLat =
    order.customerLocation?.lat ??
    (order as any).customerLat ??
    (typeof order.deliveryAddress === "object"
      ? (order.deliveryAddress as any)?.lat ?? (order.deliveryAddress as any)?.latitude
      : undefined);
  const rawCustomerLng =
    order.customerLocation?.lng ??
    (order as any).customerLng ??
    (typeof order.deliveryAddress === "object"
      ? (order.deliveryAddress as any)?.lng ?? (order.deliveryAddress as any)?.longitude
      : undefined);

  const customerLat =
    rawCustomerLat !== undefined && rawCustomerLat !== null && !isNaN(Number(rawCustomerLat))
      ? Number(rawCustomerLat)
      : undefined;
  const customerLng =
    rawCustomerLng !== undefined && rawCustomerLng !== null && !isNaN(Number(rawCustomerLng))
      ? Number(rawCustomerLng)
      : undefined;

  // Restaurant info & coordinates extraction
  const rawRestaurant = (order as any).restaurant ?? (order as any).restaurantDetails;
  const restaurantName =
    rawRestaurant?.name ??
    (order as any).restaurantName ??
    (order.restaurantId ? `Hungrilla Branch (${order.restaurantId})` : BUSINESS.defaultRestaurantName);
  const restaurantAddress =
    rawRestaurant?.address ??
    (order as any).restaurantAddress ??
    BUSINESS.defaultRestaurantAddress;

  const rawRestLat =
    rawRestaurant?.latitude ??
    rawRestaurant?.lat ??
    (order as any).restaurantLatitude ??
    (order as any).restaurantLat;
  const rawRestLng =
    rawRestaurant?.longitude ??
    rawRestaurant?.lng ??
    (order as any).restaurantLongitude ??
    (order as any).restaurantLng;

  const restaurantLat =
    rawRestLat !== undefined && rawRestLat !== null && !isNaN(Number(rawRestLat))
      ? Number(rawRestLat)
      : undefined;
  const restaurantLng =
    rawRestLng !== undefined && rawRestLng !== null && !isNaN(Number(rawRestLng))
      ? Number(rawRestLng)
      : undefined;

  return {
    id: String(order.id || ""),
    date,
    time,
    orderNumber: String(order.id || ""),
    paymentMethod: order.paymentMethod === "cod" ? "Cash on Delivery" : "Online",
    paymentStatus,
    restaurant: {
      name: restaurantName,
      address: restaurantAddress,
      latitude: restaurantLat,
      longitude: restaurantLng,
    },
    customer: {
      name: order.customerName || "Customer",
      phone: order.customerPhone || "",
      address: formatAddress(order.deliveryAddress),
      latitude: customerLat,
      longitude: customerLng,
    },
    items,
    subtotal,
    deliveryCharge,
    tax: Math.max(0, totalAmount - subtotal - deliveryCharge),
    total: totalAmount,
    fssai: BUSINESS.fssai,
    gstin: BUSINESS.gstin,
  };
};
