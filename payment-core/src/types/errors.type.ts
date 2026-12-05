export type ErrorCode =
  | 'INVALID_INPUT'
  | 'INVALID_AMOUNT'
  | 'INVALID_INVOICE_STATE'
  | 'UNSUPPORTED_PAYMENT_METHOD'
  | 'RECEIPT_GENERATION_ERROR';

export class PaymentCoreError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code);
    this.name = new.target.name;
    this.code = code;
  }
}

export class ValidationError extends PaymentCoreError {
  constructor() {
    super('INVALID_INPUT');
  }
}

export class InvalidAmountError extends PaymentCoreError {
  constructor() {
    super('INVALID_AMOUNT');
  }
}

export class InvalidInvoiceStateError extends PaymentCoreError {
  constructor() {
    super('INVALID_INVOICE_STATE');
  }
}

export class UnsupportedPaymentMethodError extends PaymentCoreError {
  constructor() {
    super('UNSUPPORTED_PAYMENT_METHOD');
  }
}

export class ReceiptGenerationError extends PaymentCoreError {
  constructor() {
    super('RECEIPT_GENERATION_ERROR');
  }
}
