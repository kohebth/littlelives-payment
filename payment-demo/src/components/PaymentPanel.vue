<script setup lang="ts">
import { ref } from 'vue';
import { Invoice, PaymentMethod } from '@littlelives/payment-core';

defineProps<{
  invoice: Invoice;
}>();

const emit = defineEmits<{
  pay: [payload: { amount: number; method: PaymentMethod }];
}>();

const paymentAmount = ref<number>(300.0);
const paymentMethod = ref<PaymentMethod>(PaymentMethod.CASH);

function handleSubmit(): void {
  emit('pay', {
    amount: Number(paymentAmount.value),
    method: paymentMethod.value,
  });
}
</script>

<template>
  <section>
    <h2>2. Invoice #{{ invoice.invoiceNumber }}</h2>
    <ul>
      <li>Status: {{ invoice.status }}</li>
      <li>Total Amount: ${{ invoice.totalAmount.toFixed(2) }}</li>
      <li>Total Tax: ${{ invoice.totalTax.toFixed(2) }}</li>
      <li>Outstanding Amount: ${{ invoice.outstandingAmount.toFixed(2) }}</li>
    </ul>

    <h3>Make Payment</h3>
    <form @submit.prevent="handleSubmit">
      <label>
        Amount:
        <input v-model.number="paymentAmount" type="number" step="0.01" />
      </label>
      <label>
        Method:
        <select v-model="paymentMethod">
          <option :value="PaymentMethod.CASH">Cash</option>
          <option :value="PaymentMethod.BANK_TRANSFER">Bank Transfer</option>
        </select>
      </label>
      <button type="submit">Pay</button>
    </form>
  </section>
</template>
