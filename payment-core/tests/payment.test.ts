import { describe, it, expect } from 'vitest';
import { processPayment } from '../src';
import {
  InvalidAmountError,
  InvalidInvoiceStateError,
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  PaymentStatus,
  UnsupportedPaymentMethodError,
  ValidationError,
} from '../src/types';

describe('processPayment', () => {
  it('handles partial payment and overpayment', () => {
    const invoice: Invoice = {
      id: 'inv-1',
      invoiceNumber: 'INV-1001',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 1000.0,
      totalTax: 0,
      outstandingAmount: 1000.0,
      status: InvoiceStatus.UNPAID,
    };

    const result1 = processPayment(invoice, 300.0, PaymentMethod.CASH);
    expect(result1.payment.status).toBe(PaymentStatus.COMPLETED);
    expect(result1.payment.paymentMethod).toBe(PaymentMethod.CASH);
    expect(result1.payment.amount).toBe(300.0);
    expect(result1.payment.referenceNumber).toMatch(/^CASH-/);
    expect(result1.overpaymentAmount).toBe(0);
    expect(result1.invoice.outstandingAmount).toBe(700.0);
    expect(result1.invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);

    const result2 = processPayment(invoice, 750.0, PaymentMethod.BANK_TRANSFER);
    expect(result2.payment.status).toBe(PaymentStatus.COMPLETED);
    expect(result2.payment.paymentMethod).toBe(PaymentMethod.BANK_TRANSFER);
    expect(result2.payment.amount).toBe(750.0);
    expect(result2.payment.referenceNumber).toMatch(/^BT-/);
    expect(result2.overpaymentAmount).toBe(50.0);
    expect(result2.invoice.outstandingAmount).toBe(-50.0);
    expect(result2.invoice.status).toBe(InvoiceStatus.OVERPAID);
  });

  it('handles full payment', () => {
    const invoice: Invoice = {
      id: 'inv-2',
      invoiceNumber: 'INV-1002',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 589.57,
      totalTax: 0,
      outstandingAmount: 589.57,
      status: InvoiceStatus.UNPAID,
    };

    const result = processPayment(invoice, 589.57, PaymentMethod.BANK_TRANSFER);

    expect(result.payment.status).toBe(PaymentStatus.COMPLETED);
    expect(result.overpaymentAmount).toBe(0);
    expect(result.invoice.outstandingAmount).toBe(0);
    expect(result.invoice.status).toBe(InvoiceStatus.PAID);
  });

  it('handles overpayment', () => {
    const invoice: Invoice = {
      id: 'inv-3',
      invoiceNumber: 'INV-1003',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 500.0,
      totalTax: 0,
      outstandingAmount: 500.0,
      status: InvoiceStatus.UNPAID,
    };

    const result = processPayment(invoice, 620.0, PaymentMethod.CASH);

    expect(result.payment.status).toBe(PaymentStatus.COMPLETED);
    expect(result.payment.amount).toBe(620.0);
    expect(result.overpaymentAmount).toBe(120.0);
    expect(result.invoice.outstandingAmount).toBe(-120.0);
    expect(result.invoice.status).toBe(InvoiceStatus.OVERPAID);
  });

  it('handles zero-amount paid invoice error', () => {
    const zeroInvoice: Invoice = {
      id: 'inv-zero',
      invoiceNumber: 'INV-ZERO',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 0,
      totalTax: 0,
      outstandingAmount: 0,
      status: InvoiceStatus.PAID,
    };

    expect(() => processPayment(zeroInvoice, 10, PaymentMethod.CASH)).toThrow(
      InvalidInvoiceStateError
    );
  });

  it('handles negative or zero payment error', () => {
    const invoice: Invoice = {
      id: 'inv-neg',
      invoiceNumber: 'INV-NEG',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 100.0,
      totalTax: 0,
      outstandingAmount: 100.0,
      status: InvoiceStatus.UNPAID,
    };

    expect(() => processPayment(invoice, -50, PaymentMethod.CASH)).toThrow(
      InvalidAmountError
    );
    expect(() => processPayment(invoice, 0, PaymentMethod.CASH)).toThrow(
      InvalidAmountError
    );
  });

  it('handles NaN and Infinity payment error', () => {
    const invoice: Invoice = {
      id: 'inv-nan',
      invoiceNumber: 'INV-NAN',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 100.0,
      totalTax: 0,
      outstandingAmount: 100.0,
      status: InvoiceStatus.UNPAID,
    };

    expect(() =>
      processPayment(invoice, Number.NaN, PaymentMethod.CASH)
    ).toThrow(InvalidAmountError);
    expect(() =>
      processPayment(invoice, Number.POSITIVE_INFINITY, PaymentMethod.CASH)
    ).toThrow(InvalidAmountError);
  });

  it('handles very large payment amounts', () => {
    const largeInvoice: Invoice = {
      id: 'inv-large',
      invoiceNumber: 'INV-LARGE',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 1_070_000_000.0,
      totalTax: 70_000_000.0,
      outstandingAmount: 1_070_000_000.0,
      status: InvoiceStatus.UNPAID,
    };

    const result = processPayment(
      largeInvoice,
      500_000_000.0,
      PaymentMethod.BANK_TRANSFER
    );
    expect(result.payment.amount).toBe(500_000_000.0);
    expect(largeInvoice.outstandingAmount).toBe(570_000_000.0);
    expect(largeInvoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);
  });

  it('handles multiple payments', () => {
    const invoice: Invoice = {
      id: 'inv-multi',
      invoiceNumber: 'INV-MULTI',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 300.0,
      totalTax: 0,
      outstandingAmount: 300.0,
      status: InvoiceStatus.UNPAID,
    };

    processPayment(invoice, 100.0, PaymentMethod.CASH);
    expect(invoice.outstandingAmount).toBe(200.0);
    expect(invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);

    processPayment(invoice, 100.0, PaymentMethod.BANK_TRANSFER);
    expect(invoice.outstandingAmount).toBe(100.0);
    expect(invoice.status).toBe(InvoiceStatus.PARTIALLY_PAID);

    processPayment(invoice, 100.0, PaymentMethod.CASH);
    expect(invoice.outstandingAmount).toBe(0);
    expect(invoice.status).toBe(InvoiceStatus.PAID);

    expect(() => processPayment(invoice, 10.0, PaymentMethod.CASH)).toThrow(
      InvalidInvoiceStateError
    );
  });

  it('handles cancelled invoice and invalid method error', () => {
    const cancelled: Invoice = {
      id: 'inv-cancelled',
      invoiceNumber: 'INV-CANCELLED',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 100.0,
      totalTax: 0,
      outstandingAmount: 100.0,
      status: InvoiceStatus.CANCELLED,
    };
    expect(() => processPayment(cancelled, 50, PaymentMethod.CASH)).toThrow(
      InvalidInvoiceStateError
    );

    const active: Invoice = {
      id: 'inv-active',
      invoiceNumber: 'INV-ACTIVE',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 100.0,
      totalTax: 0,
      outstandingAmount: 100.0,
      status: InvoiceStatus.UNPAID,
    };
    expect(() =>
      processPayment(active, 50, 'crypto' as PaymentMethod)
    ).toThrow(UnsupportedPaymentMethodError);
  });

  it('handles OVERPAID invoice error', () => {
    const overpaid: Invoice = {
      id: 'inv-overpaid',
      invoiceNumber: 'INV-OVERPAID',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 100.0,
      totalTax: 0,
      outstandingAmount: -10.0,
      status: InvoiceStatus.OVERPAID,
    };

    expect(() => processPayment(overpaid, 10, PaymentMethod.CASH)).toThrow(
      InvalidInvoiceStateError
    );
  });

  it('handles missing invoice error', () => {
    expect(() =>
      processPayment(null as unknown as Invoice, 50, PaymentMethod.CASH)
    ).toThrow(ValidationError);
  });

  it('handles invalid invoice amounts error', () => {
    const badTotal: Invoice = {
      id: 'inv-bad-total',
      invoiceNumber: 'INV-BAD-TOTAL',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: -10,
      totalTax: 0,
      outstandingAmount: 10,
      status: InvoiceStatus.UNPAID,
    };
    expect(() => processPayment(badTotal, 10, PaymentMethod.CASH)).toThrow(
      InvalidAmountError
    );

    const badOutstanding: Invoice = {
      id: 'inv-bad-out',
      invoiceNumber: 'INV-BAD-OUT',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 100,
      totalTax: 0,
      outstandingAmount: Number.NaN,
      status: InvoiceStatus.UNPAID,
    };
    expect(() =>
      processPayment(badOutstanding, 10, PaymentMethod.CASH)
    ).toThrow(InvalidAmountError);
  });

  it('handles sub-cent payment rounding', () => {
    const invoice: Invoice = {
      id: 'inv-round',
      invoiceNumber: 'INV-ROUND',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [],
      totalAmount: 200.0,
      totalTax: 0,
      outstandingAmount: 200.0,
      status: InvoiceStatus.UNPAID,
    };

    const result = processPayment(invoice, 100.555, PaymentMethod.CASH);

    expect(result.payment.amount).toBe(100.56);
    expect(invoice.outstandingAmount).toBe(99.44);
  });
});
