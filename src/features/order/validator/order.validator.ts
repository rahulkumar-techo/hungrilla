import { z } from 'zod';

export const invoiceItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  quantity: z.number().int().positive(),
  amount: z.number().nonnegative(),
});

export const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(10),
  address: z.string().min(1),
});

export const invoiceSchema = z.object({
  date: z.string(),
  orderNumber: z.string(),
  paymentMethod: z.enum([
    'CASH ON DELIVERY',
    'ONLINE',
    'CARD',
    'UPI',
  ]),
  customer: customerSchema,
  items: z.array(invoiceItemSchema).min(1),
  subtotal: z.number().nonnegative(),
  deliveryCharge: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
  fssai: z.string(),
  gstin: z.string(),
});

export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
export type Customer = z.infer<typeof customerSchema>;
export type Invoice = z.infer<typeof invoiceSchema>;