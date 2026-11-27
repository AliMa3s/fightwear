/**
 * Orders (demo implementation on localStorage).
 * Later: a Supabase "orders" table; createOrder becomes part of the payment webhook.
 */
import type { Order, OrderDraft, OrderStatus } from '@/lib/types';
import { randomId } from '@/lib/utils';
import { notify } from './events';
import { adjustStock } from './products';
import { ensureSeeded, KEYS, readJSON, writeJSON } from './storage';

function readAll(): Order[] {
  ensureSeeded();
  return readJSON<Order[]>(KEYS.orders, []);
}

function writeAll(orders: Order[]) {
  writeJSON(KEYS.orders, orders);
  notify('orders');
}

const newestFirst = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt);

function nextOrderNumber(): string {
  const counter = readJSON<number>(KEYS.orderCounter, 1001);
  writeJSON(KEYS.orderCounter, counter + 1);
  return `FG-${new Date().getFullYear()}-${String(counter).padStart(4, '0')}`;
}

/** Saves a paid order and lowers the stock. Called after a successful payment. */
export async function createOrder(draft: OrderDraft, paymentId: string): Promise<Order> {
  await adjustStock(
    draft.lines.map((line) => ({ productId: line.productId, variantId: line.variantId, quantity: line.quantity })),
    'decrease',
  );
  const now = new Date().toISOString();
  const order: Order = {
    ...draft,
    id: randomId('order'),
    number: nextOrderNumber(),
    paymentId,
    status: 'betaald',
    history: [{ status: 'betaald', at: now }],
    createdAt: now,
    updatedAt: now,
  };
  writeAll([order, ...readAll()]);
  return order;
}

export async function getOrders(filter: { status?: OrderStatus | null } = {}): Promise<Order[]> {
  const orders = readAll().sort(newestFirst);
  return filter.status ? orders.filter((order) => order.status === filter.status) : orders;
}

export async function getOrdersForUser(userId: string): Promise<Order[]> {
  return readAll()
    .filter((order) => order.customer.userId === userId)
    .sort(newestFirst);
}

export async function getOrder(id: string): Promise<Order | null> {
  return readAll().find((order) => order.id === id) ?? null;
}

export async function getOrderByPaymentId(paymentId: string): Promise<Order | null> {
  return readAll().find((order) => order.paymentId === paymentId) ?? null;
}

/** Admin: change the status. Cancelling puts the items back in stock. */
export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
  const orders = readAll();
  const order = orders.find((o) => o.id === id);
  if (!order) throw new Error('Bestelling niet gevonden');
  if (order.status === status) return order;

  const stockLines = order.lines.map((line) => ({
    productId: line.productId,
    variantId: line.variantId,
    quantity: line.quantity,
  }));
  if (status === 'geannuleerd') await adjustStock(stockLines, 'increase');
  else if (order.status === 'geannuleerd') await adjustStock(stockLines, 'decrease', { clampAtZero: true });

  const now = new Date().toISOString();
  order.status = status;
  order.updatedAt = now;
  order.history = [...order.history, { status, at: now }];
  writeAll(orders);
  return order;
}
