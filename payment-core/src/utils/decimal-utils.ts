import Decimal from 'decimal.js';
import { InvalidAmountError } from '../types';

export function toDecimal(value: number | string | Decimal): Decimal {
  return value instanceof Decimal ? value : new Decimal(value);
}

export function roundDecimal(amount: number | Decimal): Decimal {
  const dec = toDecimal(amount);
  if (!dec.isFinite()) {
    throw new InvalidAmountError();
  }
  return dec.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function roundCurrency(amount: number | Decimal): number {
  const rounded = roundDecimal(amount).toNumber();
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function minDecimal(a: Decimal, b: Decimal): Decimal {
  return Decimal.min(a, b);
}

export function maxDecimal(a: Decimal, b: Decimal): Decimal {
  return Decimal.max(a, b);
}
