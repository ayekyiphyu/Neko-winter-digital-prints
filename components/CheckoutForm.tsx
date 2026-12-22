'use client';

import { useState, useEffect } from 'react';
import { Design, KPAY_INFO, Product, getDesign } from '@/data/products';

export interface OrderSummary {
  orderCode: string;
  customerName: string;
  contact: string;
  transactionId: string;
  productName: string;
  designNames: string[];
  amountMmk: number;
}

interface CheckoutFormProps {
  selectedProduct: Product;
  selectedDesignIds: string[];
  onOrderSuccess: (summary: OrderSummary) => void;
}

export default function CheckoutForm({
  selectedProduct,
  selectedDesignIds,
  onOrderSuccess,
}: CheckoutFormProps) {
  const designs = selectedDesignIds
    .map((id) => getDesign(id))
    .filter((d): d is Design => Boolean(d));
  const designNames = designs.map((d) => `#${d.number} ${d.name}`);
  const missing = selectedProduct.designCount - designs.length;
  const needsDesign = missing > 0;
  const [orderCode, setOrderCode] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [contact, setContact] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedField, setCopiedField] = useState<'kpay' | 'code' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    setOrderCode(`NWS-${randomNum}`);
  }, []);

  const handleCopy = async (text: string, field: 'kpay' | 'code') => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim() || !contact.trim() || !transactionId.trim()) {
      setErrorMsg('ကျေးဇူးပြု၍ လိုအပ်သော အချက်အလက်အားလုံး (Transaction ID အပါအဝင်) ဖြည့်စွက်ပါ။');
      return;
    }

    if (needsDesign) {
      setErrorMsg(
        selectedProduct.designCount === 1
          ? 'Please pick a design first. / ဒီဇိုင်း ၁ ခု အရင်ရွေးပေးပါ။'
          : `Please pick ${missing} more design${missing > 1 ? 's' : ''} for your pack. / ဒီဇိုင်း ${missing} ခု ထပ်ရွေးပေးပါ။`,
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode,
          customerName: customerName.trim(),
          contact: contact.trim(),
          transactionId: transactionId.trim(),
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          designIds: designs.map((d) => d.id),
          designNames,
          amountMmk: selectedProduct.priceMmk,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit order.');
      }

      onOrderSuccess({
        orderCode,
        customerName: customerName.trim(),
        contact: contact.trim(),
        transactionId: transactionId.trim(),
        productName: selectedProduct.name,
        designNames,
        amountMmk: selectedProduct.priceMmk,
      });

      setCustomerName('');
      setContact('');
      setTransactionId('');
      const nextNum = Math.floor(100 + Math.random() * 900);
      setOrderCode(`NWS-${nextNum}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="checkout" className="py-10">
      <div className="rounded-3xl border border-[#e8dfd5] bg-white p-6 md:p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-[#3a2f2a] mb-2">
          KPay Payment &amp; Order Confirmation
        </h2>
        <p className="text-sm text-[#6b5a52] mb-6">
          ငွေလွှဲပြီးပါက Transaction ID နှင့် အော်ဒါအချက်အလက်များကို အောက်တွင် ဖြည့်သွင်းပေးပါ။
        </p>

        {/* KPay Info Box */}
        <div className="rounded-2xl bg-[#faf7f2] border border-[#e8dfd5] p-5 mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#8a756b] uppercase tracking-wider">KPay Account</p>
              <p className="font-semibold text-[#3a2f2a]">{KPAY_INFO.accountName}</p>
              <p className="text-lg font-mono font-bold text-[#b85c48]">
                {KPAY_INFO.phoneNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(KPAY_INFO.phoneNumber, 'kpay')}
              className="rounded-xl bg-[#3a2f2a] px-4 py-2 text-xs font-medium text-white hover:bg-[#52433c] transition"
            >
              {copiedField === 'kpay' ? 'Copied!' : 'Copy Number'}
            </button>
          </div>

          <hr className="border-[#e8dfd5]" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#8a756b] uppercase tracking-wider">
                Order Code (KPay မှတ်ချက်တွင် ထည့်ရေးပါ)
              </p>
              <p className="text-xl font-mono font-bold text-[#3a2f2a]">{orderCode}</p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(orderCode, 'code')}
              className="rounded-xl border border-[#b85c48] px-4 py-2 text-xs font-medium text-[#b85c48] hover:bg-[#b85c48]/5 transition"
            >
              {copiedField === 'code' ? 'Copied!' : 'Copy Order Code'}
            </button>
          </div>
        </div>

        {/* Selected Product Summary */}
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-[#b85c48]/5 px-4 py-3 text-sm">
          <span className="font-medium text-[#3a2f2a]">
            {selectedProduct.name}
            {designNames.length > 0 && (
              <span className="block text-xs text-[#8a756b]">
                Design{designNames.length > 1 ? 's' : ''}: {designNames.join(', ')}
              </span>
            )}
            {needsDesign && (
              <a href="#collection" className="block text-xs font-semibold text-[#b85c48] underline">
                {selectedProduct.designCount === 1
                  ? 'Pick a design first ↑ / ဒီဇိုင်း ရွေးပါ'
                  : `Pick ${missing} more design${missing > 1 ? 's' : ''} ↑ / ဒီဇိုင်း ${missing} ခု ထပ်ရွေးပါ`}
              </a>
            )}
          </span>
          <span className="font-bold text-[#b85c48]">
            {selectedProduct.priceMmk.toLocaleString()} Ks
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#3a2f2a] mb-1">
              Your Name / နာမည် *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Su Su"
              className="w-full rounded-xl border border-[#d8cdc1] px-4 py-2.5 text-sm focus:border-[#b85c48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#3a2f2a] mb-1">
              Messenger / Email (ဖိုင်ပို့ပေးရမည့် လိပ်စာ) *
            </label>
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. @username or name@example.com"
              className="w-full rounded-xl border border-[#d8cdc1] px-4 py-2.5 text-sm focus:border-[#b85c48] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#3a2f2a] mb-1">
              KPay Transaction ID (နောက်ဆုံး ၆ လုံး သို့မဟုတ် Ref No.) *
            </label>
            <input
              type="text"
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="e.g. 849201"
              className="w-full rounded-xl border border-[#d8cdc1] px-4 py-2.5 text-sm font-mono focus:border-[#b85c48] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#b85c48] py-3 text-sm font-semibold text-white hover:bg-[#9e4c3a] transition disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting Order...' : 'Submit Order / အော်ဒါတင်မည်'}
          </button>

          <p className="text-center text-xs text-[#7a6860] pt-1">
            {KPAY_INFO.verificationNote}
          </p>
        </form>
      </div>
    </section>
  );
}
