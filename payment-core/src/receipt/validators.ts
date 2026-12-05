import {
  Invoice,
  Payment,
  PaymentStatus,
  ReceiptGenerationError,
  ValidationError,
} from '../types';

export function validatePayment(payment: Payment): void {
  if (!payment) {
    throw new ValidationError();
  }
  if (payment.status !== PaymentStatus.COMPLETED) {
    throw new ReceiptGenerationError();
  }
}

export function validateInvoice(invoice: Invoice): void {
  if (!invoice) {
    throw new ValidationError();
  }
}

export function validatePaymentBelongsToInvoice(
  payment: Payment,
  invoice: Invoice
): void {
  if (payment.invoiceId !== invoice.id) {
    throw new ReceiptGenerationError();
  }
}
