import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: { default: 'Beheer', template: `%s · Beheer · ${siteConfig.name}` },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
