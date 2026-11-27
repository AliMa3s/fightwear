import type { Metadata } from 'next';
import { CustomerList } from '@/components/admin/customer-list';

export const metadata: Metadata = { title: 'Klanten' };

export default function AdminCustomersPage() {
  return <CustomerList />;
}
