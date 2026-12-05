# Domain Definitions

This document defines the five core domain terms in the billing and payment system: "Invoice", "InvoiceItem", "Payment", "Receipt", and "ReceiptItem".

---

## 1. Invoice

An "Invoice" is a formal billing document issued to a customer detailing the total amount owed, applicable taxes, and current payment balance.

- Key Responsibilities:
  - Aggregates line items (`InvoiceItem[]`), total tax (`totalTax`), and final payable amount (`totalAmount`).
  - Tracks the remaining unpaid balance (`outstandingAmount`).
  - Tracks payment progress via `InvoiceStatus`:
    - UNPAID: `outstandingAmount === totalAmount` (when `totalAmount > 0`).
    - PARTIALLY_PAID: `0 < outstandingAmount < totalAmount`.
    - PAID: `outstandingAmount === 0` (including zero-amount invoices).
    - OVERPAID: `outstandingAmount < 0` (customer paid more than `totalAmount`).
    - CANCELLED: Voided invoice; no payments are accepted.

---

## 2. InvoiceItem

An "InvoiceItem" represents a single billable line item within an "Invoice".

- Key Responsibilities:
  - Captures `description`, `quantity`, and `unitPrice`.
  - Computes `lineTotal = quantity × unitPrice`.
  - Applies `taxRate` (e.g., `0.07` for 7% GST) to compute `taxAmount`.
  - Belongs to a single "Invoice" (many-to-one).

---

## 3. Payment

A "Payment" represents a single monetary transaction made toward an "Invoice".

- Key Responsibilities:
  - Records the `amount` paid, `paymentDate`, `paymentMethod` (`cash` or `bank_transfer`), and `referenceNumber`.
  - Supports multiple payments for the same "Invoice", including partial payments (`0 < amount < outstandingAmount`) and overpayments (`amount > outstandingAmount`), across different payment methods.
  - Tracks transaction lifecycle via `PaymentStatus`:
    - PENDING: Initiated and awaiting confirmation (e.g., unverified `bank_transfer`).
    - COMPLETED: Confirmed and applied to the "Invoice" balance.
    - FAILED: Rejected or invalid transaction.
    - REFUNDED: Returned to the customer.

---

## 4. Receipt

A "Receipt" is an official payment confirmation issued after a "Payment" is successfully completed (`Payment.status === 'COMPLETED'`).

- Key Responsibilities:
  - Has a 1-to-1 relationship with a completed "Payment" (`paymentId`).
  - Records `receiptNumber`, `receiptDate`, `totalPaid`, and `remainingBalance` after the payment is applied (negative if overpaid).
  - Contains `ReceiptItem[]` entries reconciling the "Invoice" and its "Payment" records.
  - Creation Rule: A "Receipt" is only generated when `Payment.status === 'COMPLETED'`. No receipt is created for PENDING or FAILED payments, or for zero-amount invoices with no payment transaction.

---

## 5. ReceiptItem

A "ReceiptItem" represents the link between an "Invoice" and a "Payment" (1-to-many relationship between "Invoice" and "Payment") within a "Receipt".

- Key Responsibilities:
  - Holds `invoiceId` and `paymentId` to associate each payment entry with the corresponding invoice on the receipt.
  - Enables a "Receipt" to list both previous payments and the current payment applied to the "Invoice".
