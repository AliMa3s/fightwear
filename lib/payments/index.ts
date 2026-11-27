/**
 * Payment entry point used by the UI. Swap `provider` for a Mollie
 * implementation later — the checkout and payment pages stay the same.
 */
import type { OrderDraft } from '@/lib/types';
import { fakeProvider } from './fake-provider';
import type { FinalPaymentStatus, PaymentProvider } from './types';

const provider: PaymentProvider = fakeProvider;

export const isFakePayments = provider.id === 'fake';

export function createPayment(order: OrderDraft) {
  return provider.createPayment(order);
}

export function getPayment(paymentId: string) {
  return provider.getPayment(paymentId);
}

export function handlePaymentResult(paymentId: string, outcome?: FinalPaymentStatus) {
  return provider.handlePaymentResult(paymentId, outcome);
}

export type { FinalPaymentStatus, PaymentRecord, PaymentResult, PaymentStatus } from './types';
