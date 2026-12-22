'use client';

import { useState } from 'react';
import { PRODUCTS, Product } from '@/data/products';
import DesignCollection from '@/components/DesignCollection';
import ProductList from '@/components/ProductList';
import CheckoutForm, { OrderSummary } from '@/components/CheckoutForm';
import OrderModal from '@/components/OrderModal';

type Picks = Record<Product['id'], string[]>;

export default function HomePage() {
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]);
  // Each option keeps its own picks, so switching options never loses them.
  const [picks, setPicks] = useState<Picks>({ 'full-pack': [], 'single-card': [] });
  const [confirmedOrder, setConfirmedOrder] = useState<OrderSummary | null>(null);

  const selectedDesignIds = picks[selectedProduct.id];

  // Toggle a design in the current option. The single option swaps its one
  // design; the pack adds designs until it holds `designCount` of them.
  const toggleDesign = (designId: string) => {
    const { id, designCount } = selectedProduct;
    const current = picks[id];
    let next: string[];
    if (current.includes(designId)) {
      next = current.filter((d) => d !== designId);
    } else if (designCount === 1) {
      next = [designId];
    } else if (current.length < designCount) {
      next = [...current, designId];
    } else {
      return;
    }
    setPicks({ ...picks, [id]: next });
    if (next.length === designCount && !current.includes(designId)) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen">
      {/* Header / Hero */}
      <header className="border-b border-[#e8dfd5] bg-[#fffdf9]">
        <div className="mx-auto max-w-4xl px-5 py-10 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/neko-logo.svg"
            alt="Neko Winter logo"
            className="mx-auto mb-3 h-20 w-20 md:h-24 md:w-24"
          />
          <h1 className="text-3xl md:text-4xl font-bold text-[#3a2f2a]">
            Neko Winter Digital Prints
          </h1>
          <a
            href="#collection"
            className="mt-6 inline-block rounded-full bg-[#b85c48] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#9e4c3a] transition"
          >
            Order Now / မှာယူမည်
          </a>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-4xl px-5">
        <DesignCollection
          product={selectedProduct}
          selectedDesignIds={selectedDesignIds}
          onToggleDesign={toggleDesign}
          onSelectProduct={setSelectedProduct}
        />

        <ProductList
          products={PRODUCTS}
          selectedProductId={selectedProduct.id}
          picks={picks}
          onSelect={setSelectedProduct}
        />

        <CheckoutForm
          selectedProduct={selectedProduct}
          selectedDesignIds={selectedDesignIds}
          onOrderSuccess={(summary) => {
            setConfirmedOrder(summary);
            setPicks({ ...picks, [selectedProduct.id]: [] });
          }}
        />
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t border-[#e8dfd5] py-8 text-center text-xs text-[#8a756b]">
        © {new Date().getFullYear()} Neko Winter Studio. Built with Next.js &amp; Tailwind CSS.
      </footer>

      <OrderModal order={confirmedOrder} onClose={() => setConfirmedOrder(null)} />
    </main>
  );
}
