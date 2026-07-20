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

  const items = order.items.map((item) => ({
    id: String(item.id),
    name: item.name,
    quantity: item.quantity,
    amount: item.price * item.quantity,
  }));

  return {
    id: order.id,
    date,
    time,
    orderNumber: order.id,
    paymentMethod: order.paymentMethod === "cod" ? "Cash on Delivery" : "Online",
    paymentStatus,
    customer: {
      name: order.customerName,
      phone: order.customerPhone,
      address: order.deliveryAddress,
    },
    items,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    tax: Math.max(0, order.totalAmount - order.subtotal - order.deliveryCharge),
    total: order.totalAmount,
    fssai: BUSINESS.fssai,
    gstin: BUSINESS.gstin,
  };
};
