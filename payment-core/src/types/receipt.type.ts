export interface ReceiptItem {
  invoiceItemId: string;
  paymentId: string;
  allocatedAmount: number;
}

export interface Receipt {
  id: string;
  paymentId: string;
  receiptNumber: string;
  receiptDate: Date;
  totalPaid: number;
  remainingBalance: number;
  items: ReceiptItem[];
}
