import { InvoiceItem } from './types';

export function calculateInvoiceTotal(
  items: InvoiceItem[],
  taxRate: number
): { subtotal: number; totalTax: number; totalAmount: number } {
  throw new Error('Not implemented yet');
}
