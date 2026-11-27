import type { Metadata } from 'next';
import { AccountView } from '@/components/account/account-view';

export const metadata: Metadata = { title: 'Mijn account' };

export default function AccountPage() {
  return <AccountView />;
}
