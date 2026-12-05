import { PaymentMethod } from '../types';

export function generateReferenceNumber(method: PaymentMethod): string {
  const prefix = method === PaymentMethod.CASH ? 'CASH' : 'BT';
  const shortId = crypto.randomUUID().slice(0, 8).toUpperCase();
  return `${prefix}-${shortId}`;
}

export function generateReceiptNumber(): string {
  const shortId = crypto.randomUUID().slice(0, 8).toUpperCase();
  return `RCP-${shortId}`;
}
