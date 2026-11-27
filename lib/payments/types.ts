import type { OrderDraft, PaymentMethod } from '@/lib/types';

export type PaymentStatus = 'open' | 'paid' | 'failed' | 'canceled' | 'expired';

export type FinalPaymentStatus = Exclude<PaymentStatus, 'open'>;

export interface PaymentRecord {
  id: string;
  status: PaymentStatus;
  amount: number;
  method: PaymentMethod;
  description: string;
  /** The order to create once the payment succeeds. */
  draft: OrderDraft;
  orderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentResult {
  paymentId: string;
  /** Where to send the customer to pay (fake page now, Mollie checkout later). */
  checkoutUrl: string;
}

export interface PaymentResult {
  paymentId: string;
  status: PaymentStatus;
  orderId: string | null;
  /** Where the customer should go next. */
  redirectUrl: string;
}

/**
 * A payment provider. The demo uses the fake provider; a Mollie provider
 * (Bancontact + Wero) implements the same interface by calling serverless
 * functions that talk to the Mollie API and receive its webhook.
 */
export interface PaymentProvider {
  readonly id: string;
  createPayment(order: OrderDraft): Promise<CreatePaymentResult>;
  getPayment(paymentId: string): Promise<PaymentRecord | null>;
  /**
   * Finish a payment. The fake provider receives the outcome from the fake
   * payment page; a real provider ignores `outcome` and asks the server for the
   * status set by the webhook.
   */
  handlePaymentResult(paymentId: string, outcome?: FinalPaymentStatus): Promise<PaymentResult>;
}
