/**
 * Fake payment provider for the demo: payments live in localStorage and the
 * customer picks the outcome on a fake payment page.
 */
import { clearCart } from '@/lib/data/cart';
import { notify } from '@/lib/data/events';
import { createOrder, getOrderByPaymentId } from '@/lib/data/orders';
import { siteConfig } from '@/config/site';
import { ensureSeeded, KEYS, readJSON, writeJSON } from '@/lib/data/storage';
import { routes } from '@/lib/routes';
import type { OrderDraft } from '@/lib/types';
import { randomId, wait } from '@/lib/utils';
import type { FinalPaymentStatus, PaymentProvider, PaymentRecord, PaymentResult } from './types';

function readPayments(): PaymentRecord[] {
  ensureSeeded();
  return readJSON<PaymentRecord[]>(KEYS.payments, []);
}

function writePayments(payments: PaymentRecord[]) {
  // Keep the demo storage small: only the 30 most recent payments.
  writeJSON(KEYS.payments, payments.slice(-30));
  notify('payments');
}

function resultFor(payment: PaymentRecord): PaymentResult {
  const redirectUrl =
    payment.status === 'paid' && payment.orderId
      ? routes.orderConfirmation(payment.orderId)
      : payment.status === 'open'
        ? routes.payment(payment.id)
        : routes.orderFailed(payment.status === 'canceled' ? 'canceled' : payment.status === 'expired' ? 'expired' : 'failed');
  return { paymentId: payment.id, status: payment.status, orderId: payment.orderId, redirectUrl };
}

export const fakeProvider: PaymentProvider = {
  id: 'fake',

  async createPayment(order: OrderDraft) {
    const now = new Date().toISOString();
    const payment: PaymentRecord = {
      id: randomId('tr'),
      status: 'open',
      amount: order.total,
      method: order.paymentMethod,
      description: `${siteConfig.name} bestelling — ${order.customer.name}`,
      draft: order,
      orderId: null,
      createdAt: now,
      updatedAt: now,
    };
    writePayments([...readPayments(), payment]);
    return { paymentId: payment.id, checkoutUrl: routes.payment(payment.id) };
  },

  async getPayment(paymentId: string) {
    return readPayments().find((p) => p.id === paymentId) ?? null;
  },

  async handlePaymentResult(paymentId: string, outcome?: FinalPaymentStatus) {
    const payments = readPayments();
    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) throw new Error('Betaling niet gevonden');

    // Idempotent: a payment that is already finished keeps its result.
    if (payment.status !== 'open' || !outcome) return resultFor(payment);

    await wait(700); // feels like a real payment round-trip

    let status: FinalPaymentStatus = outcome;
    if (outcome === 'paid') {
      try {
        const existing = await getOrderByPaymentId(payment.id);
        const order = existing ?? (await createOrder(payment.draft, payment.id));
        payment.orderId = order.id;
        await clearCart();
      } catch {
        // E.g. sold out in the meantime. A real provider would refund automatically.
        status = 'failed';
      }
    }
    payment.status = status;
    payment.updatedAt = new Date().toISOString();
    writePayments(payments);
    return resultFor(payment);
  },
};
