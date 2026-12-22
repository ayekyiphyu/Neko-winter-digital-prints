'use client';

import { OrderSummary } from './CheckoutForm';

interface OrderModalProps {
  order: OrderSummary | null;
  onClose: () => void;
}

export default function OrderModal({ order, onClose }: OrderModalProps) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl border border-[#e8dfd5]">
        <div className="text-center mb-4">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700 text-xl">
            ✓
          </div>
          <h3 className="text-xl font-bold text-[#3a2f2a]">
            Order Received!
          </h3>
          <p className="text-sm text-[#6b5a52] mt-1">
            အော်ဒါလက်ခံရရှိပါပြီ။ KPay ငွေလွှဲစစ်ဆေးပြီးတာနဲ့ Digital ဖိုင်ကို ပို့ပေးပါမည်။
          </p>
        </div>

        <div className="rounded-2xl bg-[#faf7f2] border border-[#e8dfd5] p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#8a756b]">Order Code</span>
            <span className="font-mono font-bold text-[#3a2f2a]">{order.orderCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8a756b]">Transaction ID</span>
            <span className="font-mono font-bold text-[#b85c48]">{order.transactionId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8a756b]">Pack</span>
            <span className="font-medium text-[#3a2f2a] text-right">{order.productName}</span>
          </div>
          {order.designNames.length > 0 && (
            <div className="flex justify-between gap-3">
              <span className="text-[#8a756b]">
                Design{order.designNames.length > 1 ? 's' : ''}
              </span>
              <span className="font-medium text-[#3a2f2a] text-right">
                {order.designNames.map((name) => (
                  <span key={name} className="block">
                    {name}
                  </span>
                ))}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#8a756b]">Amount</span>
            <span className="font-bold text-[#3a2f2a]">
              {order.amountMmk.toLocaleString()} Ks
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8a756b]">Delivery To</span>
            <span className="font-medium text-[#3a2f2a]">{order.contact}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-[#3a2f2a] py-2.5 text-sm font-semibold text-white hover:bg-[#52433c] transition"
        >
          Close / ပိတ်မည်
        </button>
      </div>
    </div>
  );
}
