
"use client";

import type { Dispatch, SetStateAction } from "react";

type OrderItem = {
  id: number;
  item_name: string;
  quantity: number;
  price: number | string;
};

export type SelectedOrder = {
  id: number;
  customer_name: string;
  phone?: string | null;
  address: string;
  created_at: string;
  status: string;
  items: OrderItem[];
  total_amount: number | string;
};

type OrderDetailsModalProps = {
  selectedOrder: SelectedOrder | null;
  setSelectedOrder: Dispatch<SetStateAction<SelectedOrder | null>>;
  formatDate: (date: string) => string;
  statusStyle: (status: string) => string;
  currency: (amount: number) => string;
  printInvoice: (order: SelectedOrder) => void;
};

export default function OrderDetailsModal({
  selectedOrder,
  setSelectedOrder,
  formatDate,
  statusStyle,
  currency,
  printInvoice,
}: OrderDetailsModalProps) {
  if (!selectedOrder) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={() => setSelectedOrder(null)}
    >
      <div
        className="bg-[#1c1d18] border border-[#c6aa79]/30 rounded-2xl w-full max-w-3xl max-h-[92vh] max-h-[92dvh] overflow-y-auto overscroll-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#1c1d18] border-b border-white/10 p-5 md:p-6 flex justify-between items-center gap-4">
          <div>
            <p className="text-[#c6aa79] text-xs tracking-[3px]">
              SAVORA ORDER DETAILS
            </p>
            <h2 className="text-xl sm:text-2xl font-serif mt-2 break-words">
              Order #{selectedOrder.id}
            </h2>
          </div>

          <button
            onClick={() => setSelectedOrder(null)}
            className="w-9 h-9 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5"
            aria-label="Close order details"
          >
            ✕
          </button>
        </div>

        <div className="p-5 md:p-7 space-y-7">
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="bg-[#11120f] rounded-xl p-5">
              <p className="text-xs text-gray-500 tracking-widest">
                CUSTOMER
              </p>
              <h3 className="text-lg font-semibold mt-3">
                {selectedOrder.customer_name}
              </h3>
              <p className="text-sm text-gray-400 mt-2">
                {selectedOrder.phone}
              </p>
              <p className="text-sm text-gray-400 mt-3 break-words">
                {selectedOrder.address}
              </p>
            </div>

            <div className="bg-[#11120f] rounded-xl p-5">
              <p className="text-xs text-gray-500 tracking-widest">
                ORDER INFORMATION
              </p>
              <p className="text-sm mt-4">
                Order ID: #{selectedOrder.id}
              </p>
              <p className="text-sm text-gray-400 mt-3">
                {formatDate(selectedOrder.created_at)}
              </p>
              <span
                className={`inline-block mt-4 text-xs px-3 py-2 rounded-full border ${statusStyle(
                  selectedOrder.status
                )}`}
              >
                {selectedOrder.status}
              </span>
            </div>
          </div>

          <div>
            <p className="text-[#c6aa79] text-xs tracking-[3px] mb-4">
              ORDERED ITEMS
            </p>

            <div className="border border-white/10 rounded-xl overflow-hidden">
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-start gap-3 p-4 border-b border-white/5 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium break-words">
                      {item.item_name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.quantity} ×{" "}
                      {currency(Number(item.price) || 0)}
                    </p>
                  </div>

                  <p className="text-sm text-[#c6aa79] whitespace-nowrap">
                    {currency(Number(item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-[#c6aa79]/30 pt-5">
            <span className="text-gray-400">Total Amount</span>
            <span className="text-2xl font-serif text-[#c6aa79]">
              {currency(Number(selectedOrder.total_amount) || 0)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => printInvoice(selectedOrder)}
              className="flex-1 bg-[#c6aa79] text-[#171713] py-3 rounded-xl text-sm font-semibold hover:bg-[#ddc397]"
            >
              Print Invoice
            </button>

            <button
              onClick={() => setSelectedOrder(null)}
              className="flex-1 border border-white/15 text-gray-300 py-3 rounded-xl text-sm hover:bg-white/5"
            >
              Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
