import { describe, it, expect } from 'vitest';
import { generateReceipt, processPayment } from '../src';
import {
  Invoice,
  InvoiceStatus,
  Payment,
  PaymentMethod,
  PaymentStatus,
  ReceiptGenerationError,
} from '../src/types';

function makeTwoItemInvoice(): Invoice {
  return {
    id: 'inv-1',
    invoiceNumber: 'INV-1001',
    invoiceDate: new Date('2026-12-05T00:00:00Z'),
    items: [
      {
        id: 'item-A',
        description: 'Product A',
        quantity: 1,
        unitPrice: 300.0,
        lineTotal: 300.0,
        taxRate: 0,
        taxAmount: 0,
      },
      {
        id: 'item-B',
        description: 'Product B',
        quantity: 1,
        unitPrice: 100.0,
        lineTotal: 100.0,
        taxRate: 0,
        taxAmount: 0,
      },
    ],
    totalAmount: 400.0,
    totalTax: 0,
    outstandingAmount: 400.0,
    status: InvoiceStatus.UNPAID,
  };
}

describe('generateReceipt', () => {
  it('handles FIFO allocation for partial payments', () => {
    const invoice = makeTwoItemInvoice();
    const { payment: payment1 } = processPayment(
      invoice,
      350.0,
      PaymentMethod.CASH
    );
    const receipt1 = generateReceipt(payment1, invoice);

    expect(receipt1.paymentId).toBe(payment1.id);
    expect(receipt1.totalPaid).toBe(350.0);
    expect(receipt1.remainingBalance).toBe(50.0);
    expect(receipt1.items).toEqual([
      { invoiceItemId: 'item-A', paymentId: payment1.id, allocatedAmount: 300.0 },
      { invoiceItemId: 'item-B', paymentId: payment1.id, allocatedAmount: 50.0 },
    ]);

    const { payment: payment2 } = processPayment(
      invoice,
      50.0,
      PaymentMethod.BANK_TRANSFER
    );
    const receipt2 = generateReceipt(payment2, invoice);

    expect(receipt2.remainingBalance).toBe(0);
    expect(receipt2.items).toEqual([
      { invoiceItemId: 'item-B', paymentId: payment2.id, allocatedAmount: 50.0 },
    ]);
  });

  it('handles overpayment allocation and zero balance', () => {
    const invoice = makeTwoItemInvoice();
    const { payment } = processPayment(invoice, 450.0, PaymentMethod.CASH);
    const receipt = generateReceipt(payment, invoice);

    expect(invoice.outstandingAmount).toBe(-50.0);
    expect(receipt.totalPaid).toBe(450.0);
    expect(receipt.remainingBalance).toBe(0);
    expect(receipt.items).toEqual([
      { invoiceItemId: 'item-A', paymentId: payment.id, allocatedAmount: 300.0 },
      { invoiceItemId: 'item-B', paymentId: payment.id, allocatedAmount: 100.0 },
    ]);
  });

  it('handles non-COMPLETED payment error', () => {
    const invoice = makeTwoItemInvoice();
    const pendingPayment: Payment = {
      id: 'pay-pending',
      invoiceId: invoice.id,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      amount: 100.0,
      paymentDate: new Date(),
      referenceNumber: 'BT-PENDING',
      status: PaymentStatus.PENDING,
    };

    expect(() => generateReceipt(pendingPayment, invoice)).toThrow(
      ReceiptGenerationError
    );
  });

  it('handles FIFO allocation for 3-item invoice', () => {
    const invoice: Invoice = {
      id: 'inv-3-items',
      invoiceNumber: 'INV-3001',
      invoiceDate: new Date('2026-12-05T00:00:00Z'),
      items: [
        {
          id: 'item-A',
          description: 'Product A',
          quantity: 1,
          unitPrice: 100.0,
          lineTotal: 100.0,
          taxRate: 0.07,
          taxAmount: 7.0,
        },
        {
          id: 'item-B',
          description: 'Product B',
          quantity: 1,
          unitPrice: 200.0,
          lineTotal: 200.0,
          taxRate: 0.05,
          taxAmount: 10.0,
        },
        {
          id: 'item-C',
          description: 'Product C',
          quantity: 1,
          unitPrice: 150.0,
          lineTotal: 150.0,
          taxRate: 0,
          taxAmount: 0,
        },
      ],
      totalAmount: 467.0,
      totalTax: 17.0,
      outstandingAmount: 467.0,
      status: InvoiceStatus.UNPAID,
    };

    const { payment: payment1 } = processPayment(
      invoice,
      150.0,
      PaymentMethod.CASH
    );
    const receipt1 = generateReceipt(payment1, invoice);

    expect(receipt1.remainingBalance).toBe(317.0);
    expect(receipt1.items).toEqual([
      { invoiceItemId: 'item-A', paymentId: payment1.id, allocatedAmount: 107.0 },
      { invoiceItemId: 'item-B', paymentId: payment1.id, allocatedAmount: 43.0 },
    ]);

    const { payment: payment2 } = processPayment(
      invoice,
      250.0,
      PaymentMethod.BANK_TRANSFER
    );
    const receipt2 = generateReceipt(payment2, invoice);

    expect(receipt2.remainingBalance).toBe(67.0);
    expect(receipt2.items).toEqual([
      { invoiceItemId: 'item-B', paymentId: payment2.id, allocatedAmount: 167.0 },
      { invoiceItemId: 'item-C', paymentId: payment2.id, allocatedAmount: 83.0 },
    ]);

    const { payment: payment3 } = processPayment(
      invoice,
      67.0,
      PaymentMethod.CASH
    );
    const receipt3 = generateReceipt(payment3, invoice);

    expect(receipt3.remainingBalance).toBe(0);
    expect(receipt3.items).toEqual([
      { invoiceItemId: 'item-C', paymentId: payment3.id, allocatedAmount: 67.0 },
    ]);
  });
});
