/**
 * Domain types shared by the UI and the data layer.
 * All money amounts are integers in euro cents, including VAT.
 */

export type CategoryId = 'handschoenen' | 'kleding' | 'bescherming' | 'accessoires' | 'startersets';

/** A size table (maattabel) shown on product pages of its category; edited in Beheer. */
export interface SizeTable {
  id: string;
  category: CategoryId;
  title: string;
  headers: string[];
  /** Each row has one cell per header; the first cell is the size. */
  rows: string[][];
}

/** One block on the contact page. "pickup" shows the pickup address and hours. */
export type ContactBlockType = 'email' | 'phone' | 'whatsapp' | 'address' | 'hours' | 'link' | 'text' | 'pickup';

export interface ContactBlock {
  id: string;
  type: ContactBlockType;
  label: string;
  value: string;
}

/** Contact page and pickup point, edited in Beheer → Contact. */
export interface ContactInfo {
  intro: string;
  blocks: ContactBlock[];
  note: string;
  /** Also shown at checkout, in the footer and on product pages. */
  pickupAddress: string;
  pickupHours: string;
  showCompany: boolean;
}

export type CustomerType = 'klant' | 'abonnee' | 'personeel';

export type ProductBadge = 'nieuw' | 'sale';

export type VariantKind = 'maat' | 'gewicht' | 'geen';

export interface ProductVariant {
  /** Stable id inside the product, e.g. "m", "12-oz", "140" or "een-maat". */
  id: string;
  label: string;
  stock: number;
}

/** A product photo: either a bundled static file or a photo uploaded in the admin. */
export type ProductImage =
  | {
      kind: 'static';
      /** Base path inside /public/images without extension, e.g. "products/gloves-black-1". */
      src: string;
      alt: string;
    }
  | {
      kind: 'upload';
      /** Key in the photo store (IndexedDB in the demo, storage bucket later). */
      id: string;
      alt: string;
    };

export interface ProductDiscount {
  memberPrice: number;
  staffPrice: number;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  images: ProductImage[];
  /** Normal price in cents (incl. VAT). */
  price: number;
  /** Optional member / staff prices. `null` means no discount. */
  discount: ProductDiscount | null;
  variantKind: VariantKind;
  variants: ProductVariant[];
  visible: boolean;
  badge: ProductBadge | null;
  /** Lower numbers are shown first in "Aanbevolen". */
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'sortOrder'> & {
  id?: string;
  sortOrder?: number;
};

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Optional "naam van het kind / groep". */
  childName: string;
  customerType: CustomerType;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type DeliveryMethod = 'afhalen' | 'verzending';

export interface ShippingAddress {
  street: string;
  postalCode: string;
  city: string;
}

export type PaymentMethod = 'bancontact' | 'wero';

export type OrderStatus = 'betaald' | 'klaar' | 'verzonden' | 'afgehaald' | 'geannuleerd';

export interface OrderLine {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string | null;
  image: ProductImage | null;
  quantity: number;
  /** Price actually paid per unit. */
  unitPrice: number;
  /** Normal price per unit at the time of the order. */
  normalUnitPrice: number;
  priceLabel: 'Ledenprijs' | 'Personeelsprijs' | null;
}

export interface OrderCustomer {
  userId: string;
  name: string;
  email: string;
  phone: string;
  childName: string;
  customerType: CustomerType;
}

/** Everything needed to create an order, before it is paid. */
export interface OrderDraft {
  customer: OrderCustomer;
  lines: OrderLine[];
  delivery: {
    method: DeliveryMethod;
    address: ShippingAddress | null;
  };
  paymentMethod: PaymentMethod;
  note: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  /** VAT included in the total. */
  vatAmount: number;
}

export interface OrderStatusChange {
  status: OrderStatus;
  at: string;
}

export interface Order extends OrderDraft {
  id: string;
  /** Human-friendly order number, e.g. "FG-2026-0042". */
  number: string;
  paymentId: string;
  status: OrderStatus;
  history: OrderStatusChange[];
  createdAt: string;
  updatedAt: string;
}
