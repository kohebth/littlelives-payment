import { InvoiceItem, InvoiceTotals } from '../types';
import { roundCurrency, roundDecimal, toDecimal } from '../utils';
import { validateItems, validateTaxRate } from './validators';

export function calculateInvoiceTotal(
  items: InvoiceItem[],
  taxRate: number
): InvoiceTotals {
  validateItems(items);
  validateTaxRate(taxRate);

  let subtotal = toDecimal(0);

  for (const item of items) {
    const lineTotal = roundDecimal(toDecimal(item.quantity).mul(item.unitPrice));
    subtotal = subtotal.plus(lineTotal);
  }

  const totalTax = roundDecimal(subtotal.mul(taxRate));
  const totalAmount = subtotal.plus(totalTax);

  return {
    subtotal: roundCurrency(subtotal),
    totalTax: roundCurrency(totalTax),
    totalAmount: roundCurrency(totalAmount),
  };
}
