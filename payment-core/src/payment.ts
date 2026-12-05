import { Invoice, Payment, PaymentMethod } from './types';

export function processPayment(
  invoice: Invoice,
  paymentAmount: number,
  paymentMethod: PaymentMethod
): Payment {
  throw new Error('Not implemented yet');
}
