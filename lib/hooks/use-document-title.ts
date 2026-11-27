'use client';

import { useEffect } from 'react';
import { siteConfig } from '@/config/site';

/** Client-side page title for pages whose content depends on the URL query. */
export function useDocumentTitle(title: string | null | undefined) {
  useEffect(() => {
    if (title) document.title = `${title} · ${siteConfig.name}`;
  }, [title]);
}
