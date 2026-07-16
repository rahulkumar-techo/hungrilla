import { Invoice, InvoiceItem } from '@/hooks/useInvoiceGenerator';
import { OrderStatus } from '@/features/order/components/OrderCard';

// 1. Unified Types for Core Application Entities
export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string; // Added optional menu item image URL property
}

export interface HistoricalOrder {
  id: string;
  orderNumber: string;
  restaurantName: string;
  orderDate: string;
  status: OrderStatus;
  paymentMethod: string;
  deliveryAddress: string;
  items: OrderItem[];
  deliveryCharge?: number;
  tax?: number;
}

// 2. Active Tracking Order Mock
export const currentOrder = {
  restaurantName: 'Burger King',
  orderNumber: '#HG-10245',
  eta: '18 mins',
  status: 'Preparing' as const,
};

// 3. Normalized Historical Orders Data
export const orders: HistoricalOrder[] = [
  {
    id: '1',
    orderNumber: '#HG-10244',
    restaurantName: 'Burger King',
    orderDate: '16 Jul 2026 • 12:45 PM',
    status: 'Delivered',
    paymentMethod: 'UPI',
    deliveryAddress: '123, MG Road, Ranchi, Jharkhand - 834001',
    deliveryCharge: 30, // Added to accurately map out totals
    tax: 15,
    items: [
      {
        id: '1',
        name: 'Chicken Burger',
        quantity: 2,
        price: 120, // Adjusted so (2 * 120) + 109 = 349 total matching calculation
        image: 'https://picsum.photos/400/400?random=1',
      },
      {
        id: '2',
        name: 'French Fries',
        quantity: 1,
        price: 64, 
        image: 'https://picsum.photos/400/400?random=2',
      },
    ],
  },
  {
    id: '2',
    orderNumber: '#HG-10243',
    restaurantName: 'Pizza Hut',
    orderDate: '15 Jul 2026 • 08:10 PM',
    status: 'Delivered',
    paymentMethod: 'Cash on Delivery',
    deliveryAddress: '45, Circular Road, Ranchi, Jharkhand - 834001',
    deliveryCharge: 40,
    tax: 30,
    items: [
      {
        id: '3',
        name: 'Veg Supreme Pizza',
        quantity: 1,
        price: 429,
        image: 'https://unsplash.com',
      },
      {
        id: '4',
        name: 'Pepsi',
        quantity: 2,
        price: 50,
        image: 'https://unsplash.com',
      },
    ],
  },
];

// 4. Robust Factory Invoice Builder
export const buildInvoice = (order: HistoricalOrder): Invoice => {
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const deliveryCharge = order.deliveryCharge ?? 0;
  const tax = order.tax ?? 0;
  const computedTotal = subtotal + deliveryCharge + tax;

  // Process payment label layout elegantly
  const normalizedPayment = order.paymentMethod
    .toLowerCase()
    .replace(/[^a-z]/g, '_');
  
  const paymentMethodLabel = normalizedPayment === 'cash_on_delivery'
    ? 'CASH ON DELIVERY'
    : normalizedPayment.toUpperCase();

  return {
    date: order.orderDate.split('•')[0].trim(),
    orderNumber: order.orderNumber,
    paymentMethod: paymentMethodLabel,
    customer: {
      name: 'Guest User',
      phone: 'N/A',
      address: order.deliveryAddress,
    },
    // Map data definitions cleanly onto the useInvoiceGenerator interface rules
    items: order.items.map((item): InvoiceItem => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      amount: item.price * item.quantity,
      // Pass image downwards if your HTML templates can render <img src="" /> fields
      ...(item.image && { image: item.image }), 
    } as any)),
    subtotal,
    deliveryCharge,
    tax,
    total: computedTotal,
    fssai: '12345678901234',
    gstin: '12ABCDE1234F1Z5',
  };
};
