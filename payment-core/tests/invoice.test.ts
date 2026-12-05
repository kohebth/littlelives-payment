import { describe, it, expect } from 'vitest';
import { calculateInvoiceTotal } from '../src';
import { InvalidAmountError, InvoiceItem, ValidationError } from '../src/types';

function makeItem(
  description: string,
  quantity: number,
  unitPrice: number,
  taxRate = 0.07
): InvoiceItem {
  const lineTotal = Math.round(quantity * unitPrice * 100) / 100;
  return {
    id: `item-${description}`,
    description: description,
    quantity: quantity,
    unitPrice: unitPrice,
    lineTotal: lineTotal,
    taxRate: taxRate,
    taxAmount: Math.round(lineTotal * taxRate * 100) / 100,
  };
}

describe('calculateInvoiceTotal', () => {
  it('handles 7% GST invoice totals', () => {
    const items: InvoiceItem[] = [
      makeItem('Monthly Fee', 1, 500.0),
      makeItem('Activity Fee', 2, 25.5),
    ];

    const result = calculateInvoiceTotal(items, 0.07);

    expect(result.subtotal).toBe(551.0);
    expect(result.totalTax).toBe(38.57);
    expect(result.totalAmount).toBe(589.57);
  });

  it('handles 0% tax rate', () => {
    const items: InvoiceItem[] = [makeItem('Book', 3, 15.0, 0)];
    const result = calculateInvoiceTotal(items, 0);

    expect(result).toEqual({
      subtotal: 45.0,
      totalTax: 0,
      totalAmount: 45.0,
    });
  });

  it('handles decimal precision (0.1 + 0.2)', () => {
    const items: InvoiceItem[] = [
      makeItem('Item A', 1, 0.1, 0),
      makeItem('Item B', 1, 0.2, 0),
    ];
    const result = calculateInvoiceTotal(items, 0);

    expect(result.subtotal).toBe(0.3);
    expect(result.totalAmount).toBe(0.3);
  });

  it('handles zero-amount invoice totals', () => {
    const result = calculateInvoiceTotal([], 0.07);
    expect(result).toEqual({ subtotal: 0, totalTax: 0, totalAmount: 0 });
  });

  it('handles negative invoice inputs error', () => {
    const badQty: InvoiceItem[] = [makeItem('Bad', -1, 10, 0.07)];
    expect(() => calculateInvoiceTotal(badQty, 0.07)).toThrow(
      InvalidAmountError
    );
    expect(() => calculateInvoiceTotal([], -0.05)).toThrow(InvalidAmountError);
  });

  it('handles NaN tax rate error', () => {
    expect(() => calculateInvoiceTotal([], Number.NaN)).toThrow(
      InvalidAmountError
    );
  });

  it('handles very large invoice amounts', () => {
    const items: InvoiceItem[] = [makeItem('Enterprise License', 1000, 1_000_000.0)];
    const result = calculateInvoiceTotal(items, 0.07);

    expect(result.subtotal).toBe(1_000_000_000.0);
    expect(result.totalTax).toBe(70_000_000.0);
    expect(result.totalAmount).toBe(1_070_000_000.0);
  });

  it('handles empty description and non-array items error', () => {
    expect(() =>
      calculateInvoiceTotal([makeItem('   ', 1, 10)], 0.07)
    ).toThrow(ValidationError);
    expect(() =>
      calculateInvoiceTotal(null as unknown as InvoiceItem[], 0.07)
    ).toThrow(ValidationError);
  });

  it('handles negative unitPrice error', () => {
    expect(() =>
      calculateInvoiceTotal([makeItem('Bad price', 1, -10)], 0.07)
    ).toThrow(InvalidAmountError);
  });

  it('handles half-up rounding', () => {
    const items: InvoiceItem[] = [makeItem('Half-up', 1, 10.005, 0)];
    const result = calculateInvoiceTotal(items, 0);

    expect(result.subtotal).toBe(10.01);
    expect(result.totalAmount).toBe(10.01);
  });
});
