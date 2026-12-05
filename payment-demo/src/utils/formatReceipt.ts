import { Invoice, Payment, Receipt } from '@littlelives/payment-core';

/**
Receipt template:

-----------------------------------------
RECEIPT ITEM #003 / Invoice #INV-1001
Date: Dec 12, 2026
Status: PAID IN FULL
-----------------------------------------
Items Purchased:
Product A @ $10.00 * 10          $100.00
-----------------------------------------
Invoice Total:                   $100.00
-----------------------------------------
Previous Payments Received:
RECEIPT ITEM #001              -$25.00
RECEIPT ITEM #002              -$40.00

Current Payment:
RECEIPT ITEM #003              -$35.00
-----------------------------------------
Remaining Balance Due:             $0.00
-----------------------------------------
Overpaid Balance:                  $0.00
-----------------------------------------
*/

export function formatReceiptText(
  receipt: Receipt,
  index: number,
  invoice: Invoice,
  payments: Payment[]
): string {
  const prevPayments = payments.slice(0, index);
  const currentPayment = payments[index];
  const totalPaidSoFar = payments
    .slice(0, index + 1)
    .reduce((sum, p) => sum + p.amount, 0);
  const overpaidBalance = Math.max(
    0,
    Math.round((totalPaidSoFar - invoice.totalAmount) * 100) / 100
  );

  const lines: string[] = [
    '-----------------------------------------',
    `${receipt.receiptNumber} / Invoice #${invoice.invoiceNumber}`,
    `Date: ${new Date(receipt.receiptDate).toLocaleDateString()}`,
    `Status: ${invoice.status}`,
    '-----------------------------------------',
    'Items Purchased:',
    ...invoice.items.map(
      (i) =>
        `${i.description} @ $${i.unitPrice.toFixed(2)} * ${i.quantity}  $${i.lineTotal.toFixed(2)}`
    ),
    '-----------------------------------------',
    `Invoice Total: $${invoice.totalAmount.toFixed(2)}`,
    '-----------------------------------------',
  ];

  if (prevPayments.length > 0) {
    lines.push('Previous Payments Received:');
    prevPayments.forEach((p, idx) => {
      lines.push(
        `#${idx + 1} (${p.paymentMethod} - ${p.referenceNumber})  -$${p.amount.toFixed(2)}`
      );
    });
    lines.push('');
  }

  lines.push('Current Payment:');
  lines.push(
    `#${index + 1} (${currentPayment.paymentMethod} - ${currentPayment.referenceNumber})  -$${receipt.totalPaid.toFixed(2)}`
  );
  lines.push('-----------------------------------------');
  lines.push(`Remaining Balance Due: $${receipt.remainingBalance.toFixed(2)}`);
  lines.push('-----------------------------------------');
  lines.push(`Overpaid Balance: $${overpaidBalance.toFixed(2)}`);
  lines.push('-----------------------------------------');

  return lines.join('\n');
}
