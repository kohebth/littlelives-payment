import {
  InvalidAmountError,
  InvalidInvoiceStateError,
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  UnsupportedPaymentMethodError,
  ValidationError,
} from '../types';
import { assertFiniteNonNegative, assertFinitePositive } from '../utils';

const SUPPORTED_METHODS: PaymentMethod[] = [
  PaymentMethod.CASH,
  PaymentMethod.BANK_TRANSFER,
];
const NON_PAYABLE_STATUSES: InvoiceStatus[] = [
  InvoiceStatus.CANCELLED,
  InvoiceStatus.PAID,
  InvoiceStatus.OVERPAID,
];

export function validateInvoice(invoice: Invoice): void {
  if (!invoice) {
    throw new ValidationError();
  }
  if (NON_PAYABLE_STATUSES.includes(invoice.status)) {
    throw new InvalidInvoiceStateError();
  }
  assertFiniteNonNegative(invoice.totalAmount);
  if (
    typeof invoice.outstandingAmount !== 'number' ||
    !Number.isFinite(invoice.outstandingAmount)
  ) {
    throw new InvalidAmountError();
  }
}

export function validatePaymentAmount(paymentAmount: number): void {
  assertFinitePositive(paymentAmount);
}

export function validatePaymentMethod(paymentMethod: PaymentMethod): void {
  if (!SUPPORTED_METHODS.includes(paymentMethod)) {
    throw new UnsupportedPaymentMethodError();
  }
}
