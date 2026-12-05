import { InvalidAmountError } from '../types';

export function assertFiniteNonNegative(value: number): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new InvalidAmountError();
  }
}

export function assertFinitePositive(value: number): void {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new InvalidAmountError();
  }
}
