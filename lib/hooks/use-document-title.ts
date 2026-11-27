'use client';

import { useEffect } from 'react';
import { siteConfig } from '@/config/site';

/** Client-side page title for pages whose content depends on the URL query. */
export function useDocumentTitle(title: string | null | undefined) {
  useEffect(() => {
    if (!title) return;
    const full = `${title} · ${siteConfig.name}`;
    document.title = full;
    // Next.js can write its static <title> slightly later (e.g. streamed metadata in dev): keep ours.
    const observer = new MutationObserver(() => {
      if (document.title !== full) document.title = full;
    });
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [title]);
}
