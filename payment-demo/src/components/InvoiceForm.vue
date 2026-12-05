<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  calculateInvoiceTotal,
  InvoiceItem,
} from '@littlelives/payment-core';

export interface DraftItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

const emit = defineEmits<{
  create: [payload: { items: InvoiceItem[]; taxRate: number }];
}>();

const taxRate = ref<number>(0.07);
const draftItems = ref<DraftItem[]>([
  { description: 'Monthly Fee', quantity: 1, unitPrice: 500.0 },
  { description: 'Activity Fee', quantity: 2, unitPrice: 25.5 },
]);

function toInvoiceItems(items: DraftItem[], rate: number): InvoiceItem[] {
  return items.map((item, idx) => {
    const lineTotal = Math.round(item.quantity * item.unitPrice * 100) / 100;
    const taxAmount = Math.round(lineTotal * rate * 100) / 100;
    return {
      id: `item-${idx + 1}`,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: lineTotal,
      taxRate: rate,
      taxAmount: taxAmount,
    };
  });
}

const previewTotals = computed(() => {
  try {
    const items = toInvoiceItems(draftItems.value, taxRate.value);
    return calculateInvoiceTotal(items, taxRate.value);
  } catch {
    return null;
  }
});

function addItem(): void {
  draftItems.value.push({ description: '', quantity: 1, unitPrice: 0 });
}

function removeItem(index: number): void {
  draftItems.value.splice(index, 1);
}

function loadScenario1(): void {
  taxRate.value = 0.07;
  draftItems.value = [
    { description: 'Monthly Fee', quantity: 1, unitPrice: 500.0 },
    { description: 'Activity Fee', quantity: 2, unitPrice: 25.5 },
  ];
}

function loadScenario2(): void {
  taxRate.value = 0;
  draftItems.value = [
    { description: 'Annual Tuition', quantity: 1, unitPrice: 1000.0 },
  ];
}

function handleCreate(): void {
  emit('create', {
    items: toInvoiceItems(draftItems.value, taxRate.value),
    taxRate: taxRate.value,
  });
}
</script>

<template>
  <section>
    <h2>1. Create Invoice</h2>
    <div>
      <button type="button" @click="loadScenario1">Load Scenario 1</button>
      <button type="button" @click="loadScenario2">Load Scenario 2 ($1000)</button>
    </div>
    <br />
    <label>
      Tax Rate:
      <input v-model.number="taxRate" type="number" step="0.01" />
    </label>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Qty</th>
          <th>Unit Price</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, idx) in draftItems" :key="idx">
          <td><input v-model="item.description" type="text" /></td>
          <td><input v-model.number="item.quantity" type="number" /></td>
          <td><input v-model.number="item.unitPrice" type="number" step="0.01" /></td>
          <td><button type="button" @click="removeItem(idx)">Remove</button></td>
        </tr>
      </tbody>
    </table>

    <button type="button" @click="addItem">+ Add Item</button>
    <button type="button" @click="handleCreate">Create Invoice</button>

    <p v-if="previewTotals">
      Preview -> Subtotal: ${{ previewTotals.subtotal.toFixed(2) }} |
      Tax: ${{ previewTotals.totalTax.toFixed(2) }} |
      Total: ${{ previewTotals.totalAmount.toFixed(2) }}
    </p>
  </section>
</template>
