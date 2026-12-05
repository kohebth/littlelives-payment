import { InvoiceItem, ValidationError } from '../types';
import { assertFiniteNonNegative } from '../utils';

export function validateItems(items: InvoiceItem[]): void {
  if (!Array.isArray(items)) {
    throw new ValidationError();
  }
  for (const item of items) {
    if (!item.description || !item.description.trim()) {
      throw new ValidationError();
    }
    assertFiniteNonNegative(item.quantity);
    assertFiniteNonNegative(item.unitPrice);
  }
}

export function validateTaxRate(taxRate: number): void {
  assertFiniteNonNegative(taxRate);
}
