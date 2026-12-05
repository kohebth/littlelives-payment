<script setup lang="ts">
import { Invoice, Payment, Receipt } from '@littlelives/payment-core';
import { formatReceiptText } from '../utils/formatReceipt';

defineProps<{
  invoice: Invoice;
  payments: Payment[];
  receipts: Receipt[];
}>();
</script>

<template>
  <section v-if="receipts.length > 0">
    <h2>3. Receipts ({{ receipts.length }})</h2>
    <div v-for="(receipt, idx) in receipts" :key="receipt.id">
      <h4>Receipt #{{ idx + 1 }} ({{ receipt.receiptNumber }})</h4>
      <pre>{{ formatReceiptText(receipt, idx, invoice, payments) }}</pre>
      <details>
        <summary>Internal FIFO Allocation (ReceiptItem[])</summary>
        <ul>
          <li v-for="ri in receipt.items" :key="`${ri.paymentId}-${ri.invoiceItemId}`">
            {{ ri.invoiceItemId }} -> allocated: ${{ ri.allocatedAmount.toFixed(2) }}
          </li>
        </ul>
      </details>
    </div>
  </section>
</template>
