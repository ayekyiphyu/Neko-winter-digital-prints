'use client';

import { useEffect, useState } from 'react';
import {
  BACK_TEMPLATE,
  CATEGORIES,
  CategoryId,
  DESIGNS,
  PRODUCTS,
  Product,
  getCategory,
} from '@/data/products';

interface DesignCollectionProps {
  /** The option being picked for: the pack (several designs) or a single one. */
  product: Product;
  selectedDesignIds: string[];
  onToggleDesign: (designId: string) => void;
  onSelectProduct: (product: Product) => void;
}

type Filter = 'all' | CategoryId;

export default function DesignCollection({
  product,
  selectedDesignIds,
  onToggleDesign,
  onSelectProduct,
}: DesignCollectionProps) {
  const isPack = product.designCount > 1;
  const pickedCount = selectedDesignIds.length;
  const isFull = isPack && pickedCount >= product.designCount;

  const chooseLabel = (chosen: boolean) => {
    if (chosen) return isPack ? '✓ In your pack' : '✓ Chosen';
    if (!isPack) return 'Buy this one / ဒါယူမည်';
    return isFull ? `Pack full (${product.designCount}/${product.designCount})` : 'Add to pack / ရွေးမည်';
  };

  const [filter, setFilter] = useState<Filter>('all');
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [showBack, setShowBack] = useState(false);
  // Blur the designs whenever the page is not the focused window (snipping
  // tools, app switching, screen recorders' overlays) or PrintScreen is pressed.
  const [shielded, setShielded] = useState(false);

  useEffect(() => {
    const hide = () => setShielded(true);
    const show = () => setShielded(false);
    const onVisibility = () => (document.hidden ? hide() : show());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen') {
        hide();
        navigator.clipboard?.writeText('').catch(() => {});
        setTimeout(show, 1500);
      }
    };
    window.addEventListener('blur', hide);
    window.addEventListener('focus', show);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('keyup', onKey);
    return () => {
      window.removeEventListener('blur', hide);
      window.removeEventListener('focus', show);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keyup', onKey);
    };
  }, []);

  const visible = filter === 'all' ? DESIGNS : DESIGNS.filter((d) => d.category === filter);
  const zoomed = zoomIndex === null ? null : visible[zoomIndex];

  // Always open (or move to) a design showing its front.
  useEffect(() => setShowBack(false), [zoomIndex]);

  useEffect(() => {
    if (zoomIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomIndex(null);
      if (e.key === 'ArrowRight') setZoomIndex((i) => (i! + 1) % visible.length);
      if (e.key === 'ArrowLeft') setZoomIndex((i) => (i! - 1 + visible.length) % visible.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomIndex, visible.length]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'All / အားလုံး', count: DESIGNS.length },
    ...CATEGORIES.map((c) => ({
      id: c.id,
      label: `${c.emoji} ${c.label} / ${c.labelMy}`,
      count: DESIGNS.filter((d) => d.category === c.id).length,
    })),
  ];

  return (
    <section id="collection" className={`py-10 ${shielded ? 'shielded' : ''}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85c48]">Step 1</p>
      <h2 className="text-2xl font-bold text-[#3a2f2a] mb-2">
        The Collection / ဒီဇိုင်းများ
      </h2>
      <p className="text-sm text-[#6b5a52] mb-5">
        Browse by category. Tap a picture to see it larger.
      </p>

      {/* Which option the buyer is picking for, and how far along they are */}
      <div className="mb-5 rounded-2xl border border-[#e8dfd5] bg-white p-4">
        <div role="radiogroup" aria-label="Order option" className="flex flex-wrap gap-2">
          {PRODUCTS.map((p) => {
            const active = p.id === product.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectProduct(p)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'border-[#3a2f2a] bg-[#3a2f2a] text-white'
                    : 'border-[#e8dfd5] bg-white text-[#5a4a42] hover:border-[#d4a395]'
                }`}
              >
                {p.designCount > 1 ? `Pick ${p.designCount} designs` : 'Just 1 design'} ·{' '}
                {p.priceMmk.toLocaleString()} Ks
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-[#3a2f2a]">
            {isPack ? (
              <>
                <span className="font-semibold">
                  {pickedCount} / {product.designCount} chosen
                </span>{' '}
                <span className="text-[#8a756b]">
                  · ဒီဇိုင်း {product.designCount} မျိုး ရွေးပါ
                </span>
              </>
            ) : pickedCount ? (
              <span className="font-semibold">1 design chosen</span>
            ) : (
              <span className="text-[#8a756b]">Pick one design / ဒီဇိုင်း ၁ ခု ရွေးပါ</span>
            )}
          </p>
          {pickedCount === product.designCount && (
            <a
              href="#products"
              className="rounded-full bg-[#b85c48] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#9e4c3a] transition"
            >
              Continue ↓
            </a>
          )}
        </div>
        {isPack && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f1e9e1]">
            <div
              className="h-full rounded-full bg-[#b85c48] transition-all"
              style={{ width: `${(pickedCount / product.designCount) * 100}%` }}
            />
          </div>
        )}
      </div>

      <div role="tablist" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(t.id);
                setZoomIndex(null);
              }}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? 'border-[#b85c48] bg-[#b85c48] text-white'
                  : 'border-[#e8dfd5] bg-white text-[#5a4a42] hover:border-[#d4a395]'
              }`}
            >
              {t.label}
              <span className={`ml-1.5 text-xs ${active ? 'text-white/80' : 'text-[#a8968c]'}`}>
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {visible.map((design, i) => {
          const category = getCategory(design.category);
          const isChosen = selectedDesignIds.includes(design.id);
          const isDisabled = !isChosen && isFull;
          return (
            <div
              key={design.id}
              className={`overflow-hidden rounded-2xl border-2 bg-white transition ${
                isChosen ? 'border-[#b85c48] shadow-md' : 'border-[#e8dfd5]'
              }`}
            >
              <button
                type="button"
                onClick={() => setZoomIndex(i)}
                className="wm relative block w-full overflow-hidden bg-[#faf7f2]"
                aria-label={`Enlarge ${design.name}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={design.src}
                  alt={design.alt}
                  className="aspect-[3/4] w-full object-cover transition hover:scale-[1.03]"
                />
                <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold text-[#3a2f2a]">
                  #{design.number}
                </span>
                {isChosen && (
                  <span className="absolute right-2 top-2 rounded-full bg-[#b85c48] px-2 py-0.5 text-xs font-bold text-white">
                    ✓ {isPack ? selectedDesignIds.indexOf(design.id) + 1 : 'Chosen'}
                  </span>
                )}
              </button>
              <div className="p-3">
                <p className="text-sm font-semibold text-[#3a2f2a] leading-tight">{design.name}</p>
                <p className="mt-0.5 text-xs text-[#8a756b]">
                  {category.emoji} {category.label}
                </p>
                <button
                  type="button"
                  onClick={() => onToggleDesign(design.id)}
                  disabled={isDisabled}
                  aria-pressed={isChosen}
                  className={`mt-2 w-full rounded-lg py-1.5 text-xs font-semibold transition ${
                    isChosen
                      ? 'bg-[#b85c48] text-white'
                      : isDisabled
                        ? 'cursor-not-allowed border border-[#e8dfd5] text-[#a8968c]'
                        : 'border border-[#b85c48] text-[#b85c48] hover:bg-[#b85c48]/5'
                  }`}
                >
                  {chooseLabel(isChosen)}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="wm overflow-hidden rounded-xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={showBack ? (zoomed.back ?? BACK_TEMPLATE).src : zoomed.src}
              alt={showBack ? (zoomed.back ?? BACK_TEMPLATE).alt : zoomed.alt}
              className="block max-h-[80vh] max-w-full bg-white shadow-2xl"
            />
          </div>
          {visible.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomIndex((i) => (i! - 1 + visible.length) % visible.length);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-lg text-[#3a2f2a]"
                aria-label="Previous design"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomIndex((i) => (i! + 1) % visible.length);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-3 py-2 text-lg text-[#3a2f2a]"
                aria-label="Next design"
              >
                ›
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setZoomIndex(null)}
            className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-[#3a2f2a]"
          >
            Close / ပိတ်မည်
          </button>
          <div className="absolute bottom-4 flex flex-col items-center gap-2">
            <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowBack((b) => !b);
              }}
              className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-medium text-[#3a2f2a]"
            >
              {showBack ? '↻ Front / ရှေ့ဘက်' : '↻ Back side / နောက်ကျော'}
            </button>
            {(() => {
              const chosen = selectedDesignIds.includes(zoomed.id);
              return (
                <button
                  type="button"
                  disabled={!chosen && isFull}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isPack && !chosen) setZoomIndex(null);
                    onToggleDesign(zoomed.id);
                  }}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition disabled:opacity-60 ${
                    chosen ? 'bg-white text-[#b85c48]' : 'bg-[#b85c48] text-white'
                  }`}
                >
                  {chosen && isPack ? '✓ In pack · Remove' : chooseLabel(chosen)}
                </button>
              );
            })()}
            </div>
            <p className="text-sm text-white/90">
              #{zoomed.number} {zoomed.name} · {getCategory(zoomed.category).label}
              {showBack && ' · Back side'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
