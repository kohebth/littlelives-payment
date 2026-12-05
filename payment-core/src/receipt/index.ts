import { Invoice, Payment, Receipt, ReceiptItem } from '../types';
import {
  generateReceiptNumber,
  maxDecimal,
  minDecimal,
  roundCurrency,
  roundDecimal,
  toDecimal,
} from '../utils';
import {
  validateInvoice,
  validatePayment,
  validatePaymentBelongsToInvoice,
} from './validators';

export function generateReceipt(payment: Payment, invoice: Invoice): Receipt {
  validatePayment(payment);
  validateInvoice(invoice);
  validatePaymentBelongsToInvoice(payment, invoice);

  const outstandingBeforePayment = toDecimal(invoice.outstandingAmount).plus(
    payment.amount
  );
  let remainingPreviouslyPaid = maxDecimal(
    toDecimal(0),
    toDecimal(invoice.totalAmount).minus(outstandingBeforePayment)
  );

  const receiptItems: ReceiptItem[] = [];
  let remainingToAllocate = roundDecimal(payment.amount);

  for (const invoiceItem of invoice.items) {
    if (remainingToAllocate.lte(0)) {
      break;
    }

    const itemTotal = toDecimal(invoiceItem.lineTotal).plus(
      invoiceItem.taxAmount
    );
    const alreadyPaid = minDecimal(remainingPreviouslyPaid, itemTotal);
    remainingPreviouslyPaid = remainingPreviouslyPaid.minus(alreadyPaid);

    const itemRemaining = maxDecimal(toDecimal(0), itemTotal.minus(alreadyPaid));
    if (itemRemaining.lte(0)) {
      continue;
    }

    const allocated = minDecimal(remainingToAllocate, itemRemaining);
    receiptItems.push({
      invoiceItemId: invoiceItem.id,
      paymentId: payment.id,
      allocatedAmount: roundCurrency(allocated),
    });
    remainingToAllocate = remainingToAllocate.minus(allocated);
  }

  const remainingBalance = roundCurrency(
    maxDecimal(toDecimal(0), toDecimal(invoice.outstandingAmount))
  );

  return {
    id: crypto.randomUUID(),
    paymentId: payment.id,
    receiptNumber: generateReceiptNumber(),
    receiptDate: new Date(),
    totalPaid: payment.amount,
    remainingBalance: remainingBalance,
    items: receiptItems,
  };
}
