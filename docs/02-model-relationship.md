# Model Relationships

- 1 "Invoice" has N "InvoiceItem" records.
- 1 "Invoice" has N "Payment" records.
- 1 "Payment" (when status is COMPLETED) generates 1 "Receipt".
- 1 "Receipt" has N "ReceiptItem" records (allocating that payment's amount across "InvoiceItem" records).
- 1 "InvoiceItem" can be paid across multiple payments, so it can appear in N "ReceiptItem" records belonging to different "Receipt" records.

```mermaid
erDiagram
    INVOICE ||--|{ INVOICE_ITEM : "has (1:N)"
    INVOICE ||--o{ PAYMENT : "receives (1:N)"
    PAYMENT ||--o| RECEIPT : "generates when COMPLETED (1:1)"
    RECEIPT ||--|{ RECEIPT_ITEM : "contains (1:N)"
    INVOICE_ITEM ||--o{ RECEIPT_ITEM : "allocated via (1:N)"

    INVOICE {
        uuid id PK
        string invoice_number
        datetime invoice_date
        decimal total_tax
        decimal total_amount
        decimal outstanding_amount
        enum status
    }

    INVOICE_ITEM {
        uuid id PK
        uuid invoice_id FK
        string description
        decimal quantity
        decimal unit_price
        decimal line_total
        decimal tax_rate
        decimal tax_amount
    }

    PAYMENT {
        uuid id PK
        uuid invoice_id FK
        enum payment_method
        decimal amount
        datetime payment_date
        string reference_number
        enum status
    }

    RECEIPT {
        uuid id PK
        uuid payment_id FK
        string receipt_number
        datetime receipt_date
        decimal total_paid
        decimal remaining_balance
    }

    RECEIPT_ITEM {
        uuid id PK
        uuid receipt_id FK
        uuid invoice_item_id FK
        decimal allocated_amount
    }
```
