import {
  Invoice,
  InvoiceStatus,
  Payment,
  PaymentMethod,
  PaymentResult,
  PaymentStatus,
} from '../types';
import {
  generateReferenceNumber,
  roundCurrency,
  roundDecimal,
  toDecimal,
} from '../utils';
import {
  validateInvoice,
  validatePaymentAmount,
  validatePaymentMethod,
} from './validators';

function deriveInvoiceStatus(
  totalAmount: number,
  outstandingAmount: number
): InvoiceStatus {
  if (outstandingAmount === 0) {
    return InvoiceStatus.PAID;
  }
  if (outstandingAmount < 0) {
    return InvoiceStatus.OVERPAID;
  }
  if (outstandingAmount < totalAmount) {
    return InvoiceStatus.PARTIALLY_PAID;
  }
  return InvoiceStatus.UNPAID;
}

export function processPayment(
  invoice: Invoice,
  paymentAmount: number,
  paymentMethod: PaymentMethod
): PaymentResult {
  validateInvoice(invoice);
  validatePaymentAmount(paymentAmount);
  validatePaymentMethod(paymentMethod);

  const normalizedAmount = roundDecimal(paymentAmount);
  const newOutstanding = roundCurrency(
    toDecimal(invoice.outstandingAmount).minus(normalizedAmount)
  );

  invoice.outstandingAmount = newOutstanding;
  invoice.status = deriveInvoiceStatus(invoice.totalAmount, newOutstanding);

  const payment: Payment = {
    id: crypto.randomUUID(),
    invoiceId: invoice.id,
    paymentMethod: paymentMethod,
    amount: roundCurrency(normalizedAmount),
    paymentDate: new Date(),
    referenceNumber: generateReferenceNumber(paymentMethod),
    status: PaymentStatus.COMPLETED,
  };

  const overpaymentAmount =
    newOutstanding < 0 ? roundCurrency(toDecimal(newOutstanding).abs()) : 0;

  return {
    payment: payment,
    invoice: invoice,
    overpaymentAmount: overpaymentAmount,
  };
}
