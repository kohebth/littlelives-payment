# Billing & Payment Processing System

## Live Demo

- https://kohebth.github.io/littlelives-payment/payment-demo/dist/

## Project Structure

- `payment-core/`: Pure TypeScript billing, payment, and receipt logic (`decimal.js`) with unit tests (`vitest`).
- `payment-demo/`: Minimal Vue 3 + TypeScript demo UI.
- `docs/`: Domain definitions ([01-domain-definitions.md](docs/01-domain-definitions.md)) and entity relationships ([02-model-relationship.md](docs/02-model-relationship.md)).

## Running Tests

```bash
npm install
npm run build:core
npm run test:core
```

## Error Codes

| Code | Error Class | Description |
| :--- | :--- | :--- |
| `INVALID_INPUT` | `ValidationError` | Missing or malformed input (e.g., invalid `items` array, empty item description, missing invoice/payment). |
| `INVALID_AMOUNT` | `InvalidAmountError` | Non-finite (`NaN`, `Infinity`), negative, or zero amount where a non-negative or positive value is required. |
| `INVALID_INVOICE_STATE` | `InvalidInvoiceStateError` | Payment attempted on an invoice with status `CANCELLED`, `PAID`, or `OVERPAID`. |
| `UNSUPPORTED_PAYMENT_METHOD` | `UnsupportedPaymentMethodError` | Payment method is not one of the supported methods (`cash`, `bank_transfer`). |
| `RECEIPT_GENERATION_ERROR` | `ReceiptGenerationError` | Receipt requested for a payment whose status is not `COMPLETED` or that does not belong to the invoice. |
