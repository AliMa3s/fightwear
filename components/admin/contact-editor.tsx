'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CONTACT_ICONS } from '@/components/shop/contact-content';
import { Button } from '@/components/ui/button';
import { Select, Switch, TextAreaField, TextField } from '@/components/ui/field';
import { ChevronDownIcon, PlusIcon, TrashIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { CONTACT_BLOCK_TYPES, newContactBlock, resetContact, saveContact } from '@/lib/data/contact';
import { useContactInfo } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import type { ContactBlock, ContactBlockType, ContactInfo } from '@/lib/types';
import { AdminCard, AdminPageHeader } from './admin-shell';

const c = t.admin.contact;

/** Beheer → Contact: the contact page content and the pickup point used across the shop. */
export function ContactEditor() {
  const { contact, loading } = useContactInfo();
  const toast = useToast();
  // Edits live in `edited`; until the first edit (or after saving) the stored content is shown.
  const [edited, setEdited] = useState<ContactInfo | null>(null);
  const [newType, setNewType] = useState<ContactBlockType>('phone');
  const draft = edited ?? (loading ? null : contact);

  if (draft === null) {
    return (
      <>
        <AdminPageHeader title={c.title} intro={c.intro} />
        <Skeleton className="h-64 rounded-2xl" />
      </>
    );
  }

  const set = (patch: Partial<ContactInfo>) => setEdited({ ...draft, ...patch });
  const setBlock = (id: string, patch: Partial<ContactBlock>) =>
    set({ blocks: draft.blocks.map((block) => (block.id === id ? { ...block, ...patch } : block)) });
  const move = (index: number, by: number) => {
    const blocks = [...draft.blocks];
    const [block] = blocks.splice(index, 1);
    blocks.splice(index + by, 0, block);
    set({ blocks });
  };
  const dirty = JSON.stringify(draft) !== JSON.stringify(contact);

  const save = async () => {
    await saveContact(draft);
    setEdited(null);
    toast({ title: c.saved });
  };
  const reset = async () => {
    await resetContact();
    setEdited(null);
    toast({ title: c.resetDone });
  };

  return (
    <>
      <AdminPageHeader
        title={c.title}
        intro={c.intro}
        action={
          <Button onClick={save} disabled={!dirty}>
            {c.save}
          </Button>
        }
      />
      {dirty && <p className="mb-4 rounded-xl bg-warning/10 px-4 py-3 text-sm font-medium text-warning">{c.unsaved}</p>}

      <div className="flex flex-col gap-4">
        <AdminCard>
          <h2 className="mb-1 text-lg font-semibold text-ink-50">{c.pickupTitle}</h2>
          <p className="mb-4 text-sm text-ink-400">{c.pickupHint}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={c.pickupAddress} value={draft.pickupAddress} onChange={(e) => set({ pickupAddress: e.target.value })} />
            <TextField
              label={c.pickupHours}
              placeholder={c.pickupHoursPlaceholder}
              value={draft.pickupHours}
              onChange={(e) => set({ pickupHours: e.target.value })}
            />
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="mb-4 text-lg font-semibold text-ink-50">{c.pageTitle}</h2>
          <TextAreaField label={c.introText} hint={c.paragraphHint} value={draft.intro} onChange={(e) => set({ intro: e.target.value })} rows={3} />

          <h3 className="mb-3 mt-6 text-[15px] font-semibold text-ink-50">{c.blocksTitle}</h3>
          {draft.blocks.length === 0 && <p className="mb-3 text-sm text-ink-400">{c.noBlocks}</p>}
          <ul className="flex flex-col gap-3">
            {draft.blocks.map((block, index) => {
              const Icon = CONTACT_ICONS[block.type];
              return (
                <li key={block.id} className="rounded-xl border border-ink-700 bg-ink-925 p-4">
                  <div className="flex items-center gap-2">
                    <Icon size={20} className="shrink-0 text-accent-ink" />
                    <Select
                      aria-label={c.blockType}
                      value={block.type}
                      onChange={(e) => setBlock(block.id, { type: e.target.value as ContactBlockType })}
                      className="flex-1 sm:max-w-60"
                    >
                      {CONTACT_BLOCK_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {c.types[type]}
                        </option>
                      ))}
                    </Select>
                    <div className="ml-auto flex">
                      <IconAction label={c.moveUp(index + 1)} disabled={index === 0} onClick={() => move(index, -1)}>
                        <ChevronDownIcon size={18} className="rotate-180" />
                      </IconAction>
                      <IconAction label={c.moveDown(index + 1)} disabled={index === draft.blocks.length - 1} onClick={() => move(index, 1)}>
                        <ChevronDownIcon size={18} />
                      </IconAction>
                      <IconAction label={c.remove(index + 1)} danger onClick={() => set({ blocks: draft.blocks.filter((b) => b.id !== block.id) })}>
                        <TrashIcon size={18} />
                      </IconAction>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
                    <TextField label={c.label} value={block.label} onChange={(e) => setBlock(block.id, { label: e.target.value })} />
                    {block.type === 'pickup' ? (
                      <p className="self-end pb-3 text-sm text-ink-400">{c.pickupBlockHint}</p>
                    ) : block.type === 'text' || block.type === 'hours' ? (
                      <TextAreaField
                        label={c.value}
                        placeholder={c.placeholders[block.type]}
                        value={block.value}
                        onChange={(e) => setBlock(block.id, { value: e.target.value })}
                        rows={2}
                      />
                    ) : (
                      <TextField
                        label={c.value}
                        placeholder={c.placeholders[block.type]}
                        value={block.value}
                        onChange={(e) => setBlock(block.id, { value: e.target.value })}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Select aria-label={c.blockType} value={newType} onChange={(e) => setNewType(e.target.value as ContactBlockType)} className="sm:w-60">
              {CONTACT_BLOCK_TYPES.map((type) => (
                <option key={type} value={type}>
                  {c.types[type]}
                </option>
              ))}
            </Select>
            <Button variant="subtle" onClick={() => set({ blocks: [...draft.blocks, newContactBlock(newType, c.types[newType])] })}>
              <PlusIcon size={18} />
              {c.addBlock}
            </Button>
          </div>

          <div className="mt-6">
            <TextAreaField label={c.noteText} hint={c.paragraphHint} value={draft.note} onChange={(e) => set({ note: e.target.value })} rows={3} />
          </div>
          <div className="mt-5">
            <Switch checked={draft.showCompany} onChange={(value) => set({ showCompany: value })} label={c.showCompany} description={c.showCompanyHint} />
          </div>
        </AdminCard>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="ghost" onClick={reset}>
            {c.reset}
          </Button>
          <Link href={routes.contact} target="_blank" className="inline-flex min-h-11 items-center justify-center px-3 text-sm font-medium text-ink-300 underline underline-offset-4 hover:text-ink-50">
            {c.view}
          </Link>
        </div>
        <Button onClick={save} disabled={!dirty}>
          {c.save}
        </Button>
      </div>
    </>
  );
}

function IconAction({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={
        'flex size-10 items-center justify-center rounded-lg text-ink-400 transition-colors disabled:opacity-30 ' +
        (danger ? 'hover:bg-danger/10 hover:text-danger' : 'hover:bg-ink-50/[0.08] hover:text-ink-50')
      }
    >
      {children}
    </button>
  );
}
