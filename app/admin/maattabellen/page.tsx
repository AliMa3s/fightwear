import type { Metadata } from 'next';
import { SizeTableEditor } from '@/components/admin/size-table-editor';

export const metadata: Metadata = { title: 'Maattabellen' };

export default function AdminSizeTablesPage() {
  return <SizeTableEditor />;
}
