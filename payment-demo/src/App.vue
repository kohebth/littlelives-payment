<script setup lang="ts">
import { ref } from 'vue';
import {
  calculateInvoiceTotal,
  generateReceipt,
  Invoice,
  InvoiceItem,
  InvoiceStatus,
  Payment,
  PaymentCoreError,
  PaymentMethod,
  processPayment,
  Receipt,
} from '@littlelives/payment-core';
import InvoiceForm from './components/InvoiceForm.vue';
import PaymentPanel from './components/PaymentPanel.vue';
import ReceiptList from './components/ReceiptList.vue';

const invoice = ref<Invoice | null>(null);
const payments = ref<Payment[]>([]);
const receipts = ref<Receipt[]>([]);
const errorMessage = ref<string>('');

function handleCreateInvoice(payload: {
  items: InvoiceItem[];
  taxRate: number;
}): void {
  errorMessage.value = '';
  try {
    const totals = calculateInvoiceTotal(payload.items, payload.taxRate);
    invoice.value = {
      id: crypto.randomUUID(),
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      invoiceDate: new Date(),
      items: payload.items,
      totalAmount: totals.totalAmount,
      totalTax: totals.totalTax,
      outstandingAmount: totals.totalAmount,
      status:
        totals.totalAmount === 0 ? InvoiceStatus.PAID : InvoiceStatus.UNPAID,
    };
    payments.value = [];
    receipts.value = [];
  } catch (err) {
    errorMessage.value =
      err instanceof PaymentCoreError ? `${err.name} (${err.code})` : String(err);
  }
}

function handlePay(payload: { amount: number; method: PaymentMethod }): void {
  if (!invoice.value) {
    return;
  }
  errorMessage.value = '';
  try {
    const result = processPayment(
      invoice.value,
      payload.amount,
      payload.method
    );
    const receipt = generateReceipt(result.payment, result.invoice);
    payments.value.push(result.payment);
    receipts.value.push(receipt);
  } catch (err) {
    errorMessage.value =
      err instanceof PaymentCoreError ? `${err.name} (${err.code})` : String(err);
  }
}
</script>

<template>
  <main>
    <h1>Payment System Demo</h1>

    <InvoiceForm @create="handleCreateInvoice" />

    <hr />

    <p v-if="errorMessage"><strong>Error:</strong> {{ errorMessage }}</p>

    <PaymentPanel v-if="invoice" :invoice="invoice" @pay="handlePay" />

    <hr v-if="receipts.length > 0" />

    <ReceiptList
      v-if="invoice && receipts.length > 0"
      :invoice="invoice"
      :payments="payments"
      :receipts="receipts"
    />
  </main>
</template>
