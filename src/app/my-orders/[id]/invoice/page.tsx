
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

interface OrderItem {
  id: number;
  item_name: string;
  quantity: number;
  price: number | string;
}

interface Order {
  id: number;
  total_amount: number | string;
  status: string;
  payment_method: string;
  payment_status: string;
  created_at: string;
  items: OrderItem[];
}

interface OrdersResponse {
  success: boolean;
  message?: string;
  orders?: Order[];
}

export default function InvoicePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const orderId = String(params.id);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadInvoice() {
      try {
        const response = await fetch("/api/orders/my", {
          cache: "no-store",
        });

        const data = (await response.json()) as OrdersResponse;

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load invoice.");
        }

        const foundOrder = (data.orders || []).find(
          (item) => String(item.id) === orderId
        );

        if (!foundOrder) {
          throw new Error("Order not found.");
        }

        if (!cancelled) {
          setOrder(foundOrder);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInvoice();

    return () => {
      cancelled = true;
    };
  }, [session, isPending, orderId]);

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-PK", {
      dateStyle: "long",
      timeStyle: "short",
    });
  }

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#11110f] text-[#c9a66b]">
        LOADING INVOICE...
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#11110f] text-white">
        <div className="text-center">
          <h1 className="mb-5 text-3xl">Login Required</h1>
          <Link href="/login" className="text-[#c9a66b]">
            Login to continue
          </Link>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#11110f] text-white">
        <div className="text-center">
          <p className="mb-6 text-red-400">
            {error || "Order not found."}
          </p>
          <Link href="/my-orders" className="text-[#c9a66b]">
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#11110f] px-4 py-10 text-[#f5f0e6] print:bg-white print:p-0 print:text-black">
      <div className="mx-auto max-w-3xl">

        <div className="mb-6 flex justify-between print:hidden">
          <Link
            href="/my-orders"
            className="text-sm text-[#c9a66b] hover:text-white"
          >
            ← Back to My Orders
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="bg-[#c9a66b] px-6 py-3 text-xs font-bold tracking-widest text-black hover:bg-[#dfbd85]"
          >
            PRINT / SAVE PDF
          </button>
        </div>

        <section className="border border-white/10 bg-[#191916] p-7 md:p-12 print:border-gray-300 print:bg-white print:text-black">

          <div className="flex flex-col justify-between gap-6 border-b border-white/20 pb-8 sm:flex-row print:border-gray-300">
            <div>
              <h1 className="text-4xl font-bold tracking-[0.2em] text-[#c9a66b] print:text-black">
                SAVORA<span>.</span>
              </h1>

              <p className="mt-3 text-xs tracking-widest text-gray-400 print:text-gray-600">
                FINE DINING & BEAUTIFUL MOMENTS
              </p>
            </div>

            <div className="sm:text-right">
              <h2 className="font-serif text-3xl">INVOICE</h2>
              <p className="mt-2 text-sm text-gray-400 print:text-gray-600">
                Order #{order.id}
              </p>
            </div>
          </div>

          <div className="grid gap-6 py-8 sm:grid-cols-2">
            <div>
              <p className="text-xs tracking-widest text-gray-500">
                CUSTOMER
              </p>
              <p className="mt-2 text-lg">
                {session.user.name}
              </p>
            </div>

            <div>
              <p className="text-xs tracking-widest text-gray-500">
                ORDER DATE
              </p>
              <p className="mt-2 text-sm">
                {formatDate(order.created_at)}
              </p>
            </div>
          </div>

          <div className="border-t border-white/20 pt-8 print:border-gray-300">
            <h3 className="mb-6 font-serif text-2xl">
              Order Details
            </h3>

            <div className="space-y-5">
              <div className="grid grid-cols-12 gap-2 border-b border-white/20 pb-3 text-xs tracking-widest text-gray-400 print:border-gray-300 print:text-gray-600">
                <div className="col-span-6">ITEM</div>
                <div className="col-span-2 text-center">QTY</div>
                <div className="col-span-4 text-right">AMOUNT</div>
              </div>

              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 text-sm"
                >
                  <div className="col-span-6">
                    {item.item_name}
                  </div>

                  <div className="col-span-2 text-center">
                    {item.quantity}
                  </div>

                  <div className="col-span-4 text-right">
                    Rs.{" "}
                    {(
                      Number(item.price) * item.quantity
                    ).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 border-t border-white/20 pt-6 print:border-gray-300">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400 print:text-gray-600">
                Order Status
              </span>
              <span>{order.status}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-400 print:text-gray-600">
                Payment Method
              </span>
              <span>{order.payment_method}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-400 print:text-gray-600">
                Payment Status
              </span>
              <span>{order.payment_status}</span>
            </div>

            <div className="mt-8 flex justify-between border-t border-white/20 pt-6 print:border-gray-300">
              <span className="text-lg font-semibold">
                TOTAL AMOUNT
              </span>

              <span className="text-2xl font-bold text-[#c9a66b] print:text-black">
                Rs. {Number(order.total_amount).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-14 border-t border-white/20 pt-7 text-center print:border-gray-300">
            <p className="font-serif text-xl">
              Thank You for Choosing SAVORA!
            </p>

            <p className="mt-3 text-xs text-gray-500">
              We appreciate your order.
            </p>
          </div>

        </section>
      </div>
    </main>
  );
}
