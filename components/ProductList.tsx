'use client';

import { Design, FULL_PACK_REGULAR_MMK, PACK_SIZE, Product, getDesign } from '@/data/products';

interface ProductListProps {
  products: Product[];
  selectedProductId: string;
  /** The designs picked so far for each option. */
  picks: Record<Product['id'], string[]>;
  onSelect: (product: Product) => void;
}

export default function ProductList({
  products,
  selectedProductId,
  picks,
  onSelect,
}: ProductListProps) {

  return (
    <section id="products" className="py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b85c48]">Step 2</p>
      <h2 className="text-2xl font-bold text-[#3a2f2a] mb-2">
        Choose Your Option / ရွေးချယ်ရန်
      </h2>
      <p className="text-sm text-[#6b5a52] mb-6">
        Choose any {PACK_SIZE} designs in one pack, or buy just one.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        {products.map((product) => {
          const isSelected = product.id === selectedProductId;
          const chosen = picks[product.id]
            .map((id) => getDesign(id))
            .filter((d): d is Design => Boolean(d));
          const chosenDesign = chosen[0];
          return (
            <div
              key={product.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onClick={() => onSelect(product)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(product);
                }
              }}
              className={`text-left rounded-2xl p-6 border-2 transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#b85c48] bg-white shadow-md'
                  : 'border-[#e8dfd5] bg-[#fffdf9] hover:border-[#d4a395]'
              }`}
            >
              {/* Preview: the buyer's picks, with empty slots for designs still to choose */}
              <div className="mb-4 flex h-28 items-center">
                {product.designCount === 1 ? (
                  chosenDesign ? (
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={chosenDesign.src}
                        alt=""
                        className="h-28 w-[84px] rounded-lg border border-[#e8dfd5] object-cover shadow-sm"
                      />
                      <div className="text-sm">
                        <p className="text-xs text-[#8a756b]">Your design</p>
                        <p className="font-semibold text-[#3a2f2a]">
                          #{chosenDesign.number} {chosenDesign.name}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <a
                      href="#collection"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(product);
                      }}
                      className="flex h-28 w-[84px] items-center justify-center rounded-lg border-2 border-dashed border-[#d4a395] text-center text-xs text-[#b85c48]"
                    >
                      Pick a design ↑
                    </a>
                  )
                ) : (
                  <div className="relative h-28 w-full">
                    {Array.from({ length: product.designCount }, (_, i) => {
                      const d = chosen[i];
                      const style = {
                        left: `${i * 36}px`,
                        transform: `rotate(${(i - (product.designCount - 1) / 2) * 4}deg)`,
                        zIndex: i,
                      };
                      return d ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={d.id}
                          src={d.src}
                          alt=""
                          style={style}
                          className="absolute top-0 h-28 w-[84px] rounded-lg border-2 border-white object-cover shadow"
                        />
                      ) : (
                        <a
                          key={`slot-${i}`}
                          href="#collection"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect(product);
                          }}
                          style={style}
                          className="absolute top-0 flex h-28 w-[84px] items-center justify-center rounded-lg border-2 border-dashed border-[#d4a395] bg-[#fffdf9] text-lg text-[#d4a395]"
                          aria-label="Pick a design"
                        >
                          {i === chosen.length ? '+' : ''}
                        </a>
                      );
                    })}
                    <span className="absolute bottom-0 right-0 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-[#b85c48]">
                      {chosen.length}/{product.designCount}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#3a2f2a]">{product.name}</h3>
                  <p className="text-xs text-[#8a756b] mt-0.5">{product.subtitle}</p>
                </div>
                {product.badge && (
                  <span className="shrink-0 rounded-full bg-[#b85c48]/10 px-3 py-1 text-xs font-medium text-[#b85c48]">
                    {product.badge}
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-2xl font-bold text-[#b85c48]">
                  {product.priceMmk.toLocaleString()} Ks
                </span>
                {product.designCount > 1 && FULL_PACK_REGULAR_MMK > product.priceMmk && (
                  <>
                    <span className="text-sm text-[#a8968c] line-through">
                      {FULL_PACK_REGULAR_MMK.toLocaleString()} Ks
                    </span>
                    <span className="rounded bg-green-100 px-1.5 py-0.5 text-xs font-semibold text-green-800">
                      Save {(FULL_PACK_REGULAR_MMK - product.priceMmk).toLocaleString()} Ks
                    </span>
                  </>
                )}
                {product.priceJpy && (
                  <span className="text-xs text-[#8a756b]">
                    (≈ ¥{product.priceJpy.toLocaleString()} in Japan)
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm text-[#5a4a42]">{product.description}</p>

              <ul className="mt-4 space-y-1.5 text-sm text-[#4a3b34]">
                {product.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="text-[#b85c48]">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 text-xs font-semibold uppercase tracking-wide">
                {isSelected ? (
                  <span className="text-[#b85c48]">✓ Selected</span>
                ) : (
                  <span className="text-[#8a756b]">Click to select</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
