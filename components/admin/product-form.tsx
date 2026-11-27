'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { Segmented, SelectField, Switch, TextAreaField, TextField } from '@/components/ui/field';
import { AlertIcon, ArrowLeftIcon, CheckIcon, TrashIcon } from '@/components/ui/icons';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { CATEGORY_IDS, ONE_SIZE_ID, SIZE_PRESETS, variantIdFromLabel } from '@/lib/catalog';
import { deletePhotos } from '@/lib/data/photos';
import { deleteProduct, saveProduct } from '@/lib/data/products';
import { StorageFullError } from '@/lib/data/storage';
import { parsePriceInput, priceToInput } from '@/lib/format';
import { useProduct } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import type { CategoryId, Product, ProductBadge, ProductImage, ProductInput, ProductVariant } from '@/lib/types';
import { cn } from '@/lib/utils';
import { AdminCard } from './admin-shell';
import { PhotoUploader } from './photo-uploader';

interface SizeState {
  checked: boolean;
  stock: string;
}

interface FormState {
  name: string;
  category: CategoryId;
  description: string;
  images: ProductImage[];
  price: string;
  discountEnabled: boolean;
  memberPrice: string;
  staffPrice: string;
  hasSizes: boolean;
  sizes: Record<string, SizeState>;
  oneSizeStock: string;
  badge: ProductBadge | null;
  visible: boolean;
}

type Errors = Partial<Record<'name' | 'price' | 'memberPrice' | 'staffPrice' | 'sizes' | 'stock', string>>;

function initialState(product: Product | null): FormState {
  if (!product) {
    return {
      name: '',
      category: 'kleding',
      description: '',
      images: [],
      price: '',
      discountEnabled: false,
      memberPrice: '',
      staffPrice: '',
      hasSizes: true,
      sizes: {},
      oneSizeStock: '0',
      badge: null,
      visible: true,
    };
  }
  const hasSizes = product.variantKind !== 'geen';
  return {
    name: product.name,
    category: product.category,
    description: product.description,
    images: product.images,
    price: priceToInput(product.price),
    discountEnabled: !!product.discount,
    memberPrice: priceToInput(product.discount?.memberPrice),
    staffPrice: priceToInput(product.discount?.staffPrice),
    hasSizes,
    sizes: hasSizes
      ? Object.fromEntries(product.variants.map((v) => [v.label, { checked: true, stock: String(v.stock) }]))
      : {},
    oneSizeStock: hasSizes ? '0' : String(product.variants[0]?.stock ?? 0),
    badge: product.badge,
    visible: product.visible,
  };
}

const parseStock = (value: string) => (value.trim() === '' ? 0 : Number(value));
const validStock = (value: string) => value.trim() === '' || /^\d+$/.test(value.trim());

export function EditProductView() {
  const id = useSearchParams().get('id');
  const { product, loading } = useProduct(id, { includeHidden: true });
  if (loading) return <FormSkeleton />;
  if (!product) {
    return (
      <EmptyState
        icon={<AlertIcon />}
        title={t.admin.form.notFound}
        action={
          <ButtonLink href={routes.admin.products} font="body" shape="soft">
            {t.admin.form.backToList}
          </ButtonLink>
        }
      />
    );
  }
  return <ProductForm key={product.id} product={product} />;
}

export function ProductForm({ product }: { product: Product | null }) {
  const router = useRouter();
  const toast = useToast();
  const initial = useMemo(() => initialState(product), [product]);
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const tracker = useRef({ uploads: [] as string[], saved: false });
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  // Photos uploaded in a form that is never saved are removed again.
  useEffect(() => {
    const state = tracker.current;
    return () => {
      if (!state.saved && state.uploads.length) void deletePhotos(state.uploads);
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const preset = SIZE_PRESETS[form.category];
  const presetLabels = preset.groups.flatMap((g) => g.options);
  const extraLabels = Object.keys(form.sizes).filter((label) => !presetLabels.includes(label));
  const groups = extraLabels.length ? [...preset.groups, { label: 'Andere', options: extraLabels }] : preset.groups;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setSize = (label: string, patch: Partial<SizeState>) =>
    setForm((f) => ({
      ...f,
      sizes: { ...f.sizes, [label]: { checked: f.sizes[label]?.checked ?? false, stock: f.sizes[label]?.stock ?? '', ...patch } },
    }));

  const validate = (): Errors => {
    const next: Errors = {};
    const price = parsePriceInput(form.price);
    if (!form.name.trim()) next.name = t.admin.form.errors.name;
    if (price === null || price <= 0) next.price = t.admin.form.errors.price;
    if (form.discountEnabled && price) {
      const member = parsePriceInput(form.memberPrice);
      const staff = parsePriceInput(form.staffPrice);
      if (member === null || member <= 0 || member >= price) next.memberPrice = t.admin.form.errors.memberPrice;
      if (staff === null || staff <= 0 || staff >= price) next.staffPrice = t.admin.form.errors.staffPrice;
    }
    if (form.hasSizes) {
      const checked = Object.entries(form.sizes).filter(([, s]) => s.checked);
      if (!checked.length) next.sizes = t.admin.form.errors.sizes;
      else if (checked.some(([, s]) => !validStock(s.stock))) next.stock = t.admin.form.errors.stock;
    } else if (!validStock(form.oneSizeStock)) next.stock = t.admin.form.errors.stock;
    return next;
  };

  const buildVariants = (): ProductVariant[] => {
    if (!form.hasSizes) return [{ id: ONE_SIZE_ID, label: 'Eén maat', stock: parseStock(form.oneSizeStock) }];
    return groups
      .flatMap((g) => g.options)
      .filter((label) => form.sizes[label]?.checked)
      .map((label) => ({ id: variantIdFromLabel(label), label, stock: parseStock(form.sizes[label].stock) }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      toast({ tone: 'error', title: t.admin.form.errors.summary });
      const first = (['name', 'price', 'memberPrice', 'staffPrice', 'sizes', 'stock'] as const).find((key) => found[key]);
      document.getElementById(`pf-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    const price = parsePriceInput(form.price)!;
    const input: ProductInput = {
      id: product?.id,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      images: form.images.map((image) => (image.kind === 'upload' ? { ...image, alt: form.name.trim() } : image)),
      price,
      discount: form.discountEnabled
        ? { memberPrice: parsePriceInput(form.memberPrice)!, staffPrice: parsePriceInput(form.staffPrice)! }
        : null,
      variantKind: form.hasSizes ? preset.kind : 'geen',
      variants: buildVariants(),
      visible: form.visible,
      badge: form.badge,
      sortOrder: product?.sortOrder,
    };
    try {
      await saveProduct(input);
      tracker.current.saved = true;
      toast({ title: product ? t.admin.form.saved : t.admin.form.created, description: input.name });
      router.push(routes.admin.products);
    } catch (error) {
      setSaving(false);
      toast({
        tone: 'error',
        title: error instanceof StorageFullError ? error.message : t.checkout.errors.generic,
      });
    }
  };

  const leave = () => {
    if (dirty) setConfirmLeave(true);
    else router.push(routes.admin.products);
  };

  return (
    <form onSubmit={submit} noValidate>
      <button type="button" onClick={leave} className="-ml-1 inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-300 hover:text-ink-50">
        <ArrowLeftIcon size={18} />
        {t.admin.form.backToList}
      </button>
      <h1 className="mt-2 text-[1.75rem] font-semibold leading-tight tracking-tight text-ink-50 sm:text-[2rem]">
        {product ? t.admin.form.editTitle : t.admin.form.newTitle}
      </h1>

      <div className="mt-6 flex flex-col gap-4">
        <Section title={t.admin.form.photos}>
          <PhotoUploader
            images={form.images}
            onChange={(images) => update('images', images)}
            onUploaded={(ids) => tracker.current.uploads.push(...ids)}
            altText={form.name || 'Productfoto'}
          />
        </Section>

        <Section title={t.admin.form.basics}>
          <div className="flex flex-col gap-4">
            <TextField
              id="pf-name"
              label={t.admin.form.name}
              placeholder={t.admin.form.namePlaceholder}
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              error={errors.name}
            />
            <SelectField
              label={t.admin.form.category}
              value={form.category}
              onChange={(e) => update('category', e.target.value as CategoryId)}
            >
              {CATEGORY_IDS.map((id) => (
                <option key={id} value={id}>
                  {t.categories[id].label}
                </option>
              ))}
            </SelectField>
            <TextAreaField
              label={t.admin.form.description}
              placeholder={t.admin.form.descriptionPlaceholder}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              rows={5}
            />
          </div>
        </Section>

        <Section title={t.admin.form.price}>
          <div className="flex flex-col gap-5">
            <TextField
              id="pf-price"
              label={t.admin.form.normalPrice}
              hint={t.admin.form.priceHint}
              inputMode="decimal"
              placeholder="24,95"
              prefix="€"
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
              error={errors.price}
              containerClassName="sm:max-w-xs"
            />
            <div className="rounded-xl border border-ink-800 bg-ink-925 p-4">
              <Switch
                checked={form.discountEnabled}
                onChange={(value) => update('discountEnabled', value)}
                label={t.admin.form.discountSwitch}
                description={t.admin.form.discountHint}
                size="lg"
              />
              {form.discountEnabled && (
                <div className="mt-5 grid animate-fade-in gap-4 border-t border-ink-800 pt-5 sm:grid-cols-2">
                  <TextField
                    id="pf-memberPrice"
                    label={t.admin.form.memberPrice}
                    inputMode="decimal"
                    placeholder="19,95"
                    prefix="€"
                    value={form.memberPrice}
                    onChange={(e) => update('memberPrice', e.target.value)}
                    error={errors.memberPrice}
                  />
                  <TextField
                    id="pf-staffPrice"
                    label={t.admin.form.staffPrice}
                    inputMode="decimal"
                    placeholder="14,95"
                    prefix="€"
                    value={form.staffPrice}
                    onChange={(e) => update('staffPrice', e.target.value)}
                    error={errors.staffPrice}
                  />
                </div>
              )}
            </div>
          </div>
        </Section>

        <Section title={t.admin.form.sizes}>
          <Switch
            checked={form.hasSizes}
            onChange={(value) => update('hasSizes', value)}
            label={t.admin.form.hasSizes}
            description={form.hasSizes ? t.admin.form.hasSizesHint : undefined}
            size="lg"
          />
          {form.hasSizes ? (
            <div id="pf-sizes" className="mt-5 flex scroll-mt-32 flex-col gap-5">
              {groups.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 text-sm font-medium text-ink-400">{group.label}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.options.map((label) => {
                      const state = form.sizes[label] ?? { checked: false, stock: '' };
                      return (
                        <div
                          key={label}
                          className={cn(
                            'flex items-center gap-3 rounded-xl border p-2 pl-2 transition-colors',
                            state.checked ? 'border-accent-line bg-accent-soft' : 'border-ink-700 bg-ink-925',
                          )}
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={state.checked}
                            aria-label={label}
                            onClick={() => setSize(label, { checked: !state.checked, stock: state.stock || (state.checked ? state.stock : '0') })}
                            className="flex min-h-11 flex-1 items-center gap-3 rounded-lg px-2 text-left"
                          >
                            <span
                              className={cn(
                                'flex size-6 shrink-0 items-center justify-center rounded-md border transition-colors',
                                state.checked ? 'border-accent bg-accent text-accent-fg' : 'border-ink-500',
                              )}
                            >
                              {state.checked && <CheckIcon size={16} strokeWidth={3} />}
                            </span>
                            <span className="text-[15px] font-semibold text-ink-50">{label}</span>
                          </button>
                          <label className="flex items-center gap-2 pr-2">
                            <span className="sr-only">{t.admin.form.stockFor(label)}</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={state.checked ? state.stock : ''}
                              disabled={!state.checked}
                              placeholder="–"
                              onChange={(e) => setSize(label, { stock: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                              className="h-11 w-16 rounded-lg border border-ink-600 bg-ink-900 text-center text-base font-semibold text-ink-50 tabular focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15 disabled:border-transparent disabled:bg-transparent"
                            />
                            <span className={cn('text-sm', state.checked ? 'text-ink-300' : 'text-ink-600')}>{t.admin.form.pieces}</span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {(errors.sizes || errors.stock) && (
                <p role="alert" className="flex items-center gap-2 text-sm text-danger">
                  <AlertIcon size={16} />
                  {errors.sizes ?? errors.stock}
                </p>
              )}
            </div>
          ) : (
            <div id="pf-stock" className="mt-5 scroll-mt-32 sm:max-w-xs">
              <TextField
                label={t.admin.form.oneSizeStock}
                inputMode="numeric"
                value={form.oneSizeStock}
                onChange={(e) => update('oneSizeStock', e.target.value.replace(/\D/g, '').slice(0, 4))}
                suffix={<span className="pr-3 text-sm text-ink-400">{t.admin.form.pieces}</span>}
                error={errors.stock}
              />
            </div>
          )}
        </Section>

        <Section title={t.admin.form.badge}>
          <Segmented<'geen' | ProductBadge>
            label={t.admin.form.badge}
            value={form.badge ?? 'geen'}
            onChange={(value) => update('badge', value === 'geen' ? null : value)}
            options={[
              { value: 'geen', label: t.admin.form.badgeNone },
              { value: 'nieuw', label: t.badges.nieuw },
              { value: 'sale', label: t.badges.sale },
            ]}
            className="w-full sm:w-auto"
          />
        </Section>

        <Section title={t.admin.form.visibility}>
          <Switch
            checked={form.visible}
            onChange={(value) => update('visible', value)}
            label={t.admin.form.visible}
            description={t.admin.form.visibleHint}
            size="lg"
          />
        </Section>

        {product && (
          <div className="flex justify-center py-2 sm:justify-start">
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-danger transition-colors hover:bg-danger/10"
            >
              <TrashIcon size={18} />
              {t.admin.form.delete}
            </button>
          </div>
        )}
      </div>

      {/* Sits above the mobile admin navigation and the hosting badge (--badge-h, see globals.css). */}
      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom)+var(--badge-h,0px))] z-30 mt-6 lg:bottom-[calc(1rem+var(--badge-h,0px))]">
        <div className="flex items-center gap-3 rounded-2xl border border-ink-700 bg-ink-850/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <p className="hidden flex-1 pl-2 text-sm text-ink-400 sm:block">{dirty ? t.admin.form.unsaved : ''}</p>
          <Button type="button" variant="ghost" font="body" shape="soft" size="lg" onClick={leave} className="shrink-0">
            {t.common.cancel}
          </Button>
          <Button type="submit" font="body" shape="soft" size="lg" loading={saving} className="flex-1 sm:flex-none sm:px-10">
            {saving ? t.admin.form.saving : t.admin.form.save}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={t.admin.form.deleteTitle}
        text={t.admin.form.deleteText(product?.name ?? '')}
        confirmLabel={t.admin.form.deleteConfirm}
        onConfirm={async () => {
          if (!product) return;
          await deleteProduct(product.id);
          tracker.current.saved = true;
          setConfirmDelete(false);
          toast({ tone: 'info', title: t.admin.form.deleted, description: product.name });
          router.push(routes.admin.products);
        }}
      />
      <ConfirmDialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title={t.admin.form.leaveTitle}
        text={t.admin.form.unsaved}
        confirmLabel={t.admin.form.leaveConfirm}
        cancelLabel={t.admin.form.leaveCancel}
        onConfirm={() => {
          setConfirmLeave(false);
          router.push(routes.admin.products);
        }}
      />
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AdminCard>
      <h2 className="mb-4 text-lg font-semibold text-ink-50">{title}</h2>
      {children}
    </AdminCard>
  );
}

function FormSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-4 h-10 w-64" />
      <div className="mt-6 flex flex-col gap-4">
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export function BackToProducts() {
  return (
    <Link href={routes.admin.products} className="inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-300 hover:text-ink-50">
      <ArrowLeftIcon size={18} />
      {t.admin.form.backToList}
    </Link>
  );
}
