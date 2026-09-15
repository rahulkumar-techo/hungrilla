import type { UserOrderQueryOrder } from "@/features/order/order.types";
import type { Invoice } from "@/hooks/useInvoiceGenerator";

const BUSINESS = {
  fssai: "12345678901234",
  gstin: "10ABCDE1234F1Z5",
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

  return {
    id: String(order.id || ""),
    date,
    time,
    orderNumber: String(order.id || ""),
    paymentMethod: order.paymentMethod === "cod" ? "Cash on Delivery" : "Online",
    paymentStatus,
    customer: {
      name: order.customerName || "Customer",
      phone: order.customerPhone || "",
      address: formatAddress(order.deliveryAddress),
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
