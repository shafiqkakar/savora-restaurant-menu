
"use client";

import { useEffect, useState } from "react";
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

const statuses = ["Pending", "Preparing", "Ready", "Completed"];

export default function MyOrders() {
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [cancelMessage, setCancelMessage] = useState("");

  useEffect(() => {
    if (sessionPending) return;

    if (!session) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchOrders() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/orders/my", {
          cache: "no-store",
        });

        const data = (await response.json()) as OrdersResponse;

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load orders.");
        }

        if (!cancelled) {
          setOrders(data.orders || []);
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
          setRefreshing(false);
        }
      }
    }

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [session, sessionPending, refreshKey]);

  function refreshOrders() {
    setRefreshing(true);
    setRefreshKey((current) => current + 1);
  }

  async function cancelOrder(orderId: number) {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${orderId}?`
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setCancelMessage("");

      const response = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to cancel order.");
      }

      setCancelMessage(`Order #${orderId} cancelled successfully.`);

      // Update status immediately on the page.
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: "Cancelled" }
            : order
        )
      );
    } catch (err) {
      setCancelMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setCancellingId(null);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getStatusIndex(status: string) {
    return statuses.indexOf(status);
  }

  if (sessionPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#11110f] text-[#f5f0e6]">
        <p className="text-sm tracking-widest text-[#c9a66b]">
          LOADING YOUR ORDERS...
        </p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#11110f] px-6 text-[#f5f0e6]">
        <div className="w-full max-w-lg border border-white/10 bg-[#191916] p-10 text-center">
          <p className="mb-5 text-xs tracking-[0.3em] text-[#c9a66b]">
            CUSTOMER ACCOUNT
          </p>

          <h1 className="font-serif text-4xl">My Orders</h1>

          <p className="mt-5 text-sm leading-7 text-gray-400">
            Please login to your account to view your order history and track
            your orders.
          </p>

          <Link
            href="/login"
            className="mt-8 inline-block bg-[#c9a66b] px-8 py-4 text-xs font-bold tracking-widest text-black hover:bg-[#dfbd85]"
          >
            LOGIN TO CONTINUE
          </Link>

          <div>
            <Link
              href="/"
              className="mt-6 inline-block text-sm text-gray-400 hover:text-[#c9a66b]"
            >
              ← Back to SAVORA
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#11110f] px-6 py-16 text-[#f5f0e6] md:px-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-20 inline-block text-[#c9a66b] hover:text-white"
        >
          ← Back to SAVORA
        </Link>

        <div className="mb-16">
          <p className="mb-5 text-xs tracking-[0.3em] text-[#c9a66b]">
            YOUR SAVORA ACCOUNT
          </p>

          <h1 className="font-serif text-6xl md:text-8xl">
            My Orders
          </h1>

          <p className="mt-6 text-lg text-gray-400">
            Welcome, {session.user.name}. Track your orders here.
          </p>
        </div>

        <div className="mb-8 flex justify-end">
          <button
            type="button"
            onClick={refreshOrders}
            disabled={refreshing}
            className="border border-[#c9a66b] px-6 py-3 text-xs tracking-widest text-[#c9a66b] transition hover:bg-[#c9a66b] hover:text-black disabled:opacity-50"
          >
            {refreshing ? "REFRESHING..." : "↻ REFRESH ORDERS"}
          </button>
        </div>

        {cancelMessage && (
          <div className="mb-8 border border-white/10 bg-[#191916] p-4 text-sm text-[#c9a66b]">
            {cancelMessage}
          </div>
        )}

        {error && (
          <div className="mb-8 border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-300">
            {error}
            <button
              type="button"
              onClick={refreshOrders}
              className="ml-3 underline"
            >
              Try again
            </button>
          </div>
        )}

        {!error && orders.length === 0 && (
          <div className="border border-white/10 bg-[#191916] px-6 py-20 text-center">
            <p className="font-serif text-3xl">No orders yet.</p>

            <p className="mt-4 text-sm text-gray-400">
              Your orders will appear here after checkout.
            </p>

            <Link
              href="/#menu"
              className="mt-8 inline-block bg-[#c9a66b] px-8 py-4 text-xs font-bold tracking-widest text-black hover:bg-[#dfbd85]"
            >
              EXPLORE MENU
            </Link>
          </div>
        )}

        <div className="space-y-8">
          {orders.map((order) => {
            const currentIndex = getStatusIndex(order.status);

            return (
              <article
                key={order.id}
                className="border border-white/10 bg-[#191916] p-6 md:p-9"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs tracking-widest text-gray-500">
                      ORDER NUMBER
                    </p>

                    <h2 className="mt-2 font-serif text-2xl text-[#c9a66b]">
                      #{order.id}
                    </h2>

                    <p className="mt-2 text-xs text-gray-500">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span
                    className={`w-fit border px-5 py-2 text-xs tracking-widest ${
                      order.status === "Cancelled"
                        ? "border-red-500/50 text-red-400"
                        : "border-[#c9a66b]/50 text-[#c9a66b]"
                    }`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                </div>

                <div className="py-7">
                  <h3 className="mb-5 font-serif text-xl">
                    Order Summary
                  </h3>

                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between gap-4 text-sm"
                      >
                        <div>
                          <p>{item.item_name}</p>
                          <p className="mt-1 text-xs text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="whitespace-nowrap text-[#c9a66b]">
                          Rs.{" "}
                          {(
                            Number(item.price) * item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 flex justify-between border-t border-white/10 pt-5">
                    <span className="text-sm text-gray-400">
                      Total Amount
                    </span>

                    <span className="text-xl font-semibold text-[#c9a66b]">
                      Rs. {Number(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-white/10 py-6">
                  <Link
                    href={`/my-orders/${order.id}/invoice`}
                    className="inline-block bg-[#c9a66b] px-6 py-3 text-xs font-bold tracking-widest text-black transition hover:bg-[#dfbd85]"
                  >
                    VIEW / PRINT INVOICE →
                  </Link>
                </div>

                {order.status === "Pending" && (
                  <div className="border-t border-white/10 py-6">
                    <button
                      type="button"
                      onClick={() => cancelOrder(order.id)}
                      disabled={cancellingId === order.id}
                      className="border border-red-500/60 px-6 py-3 text-xs font-bold tracking-widest text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                    >
                      {cancellingId === order.id
                        ? "CANCELLING..."
                        : "CANCEL ORDER"}
                    </button>
                  </div>
                )}

                <div className="border-t border-white/10 py-7">
                  <h3 className="mb-7 font-serif text-xl">
                    Order Tracking
                  </h3>

                  {order.status === "Cancelled" ? (
                    <p className="border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                      This order has been cancelled.
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {statuses.map((status, index) => {
                        const completed =
                          currentIndex >= 0 && index <= currentIndex;

                        return (
                          <div key={status} className="text-center">
                            <div
                              className={`mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full border text-xs ${
                                completed
                                  ? "border-[#c9a66b] bg-[#c9a66b] text-black"
                                  : "border-white/20 text-gray-500"
                              }`}
                            >
                              {completed ? "✓" : index + 1}
                            </div>

                            <p
                              className={`text-[10px] sm:text-xs ${
                                completed
                                  ? "text-[#c9a66b]"
                                  : "text-gray-500"
                              }`}
                            >
                              {status}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs tracking-widest text-gray-500">
                      PAYMENT METHOD
                    </p>

                    <p className="mt-2 text-sm">
                      {order.payment_method}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs tracking-widest text-gray-500">
                      PAYMENT STATUS
                    </p>

                    <p className="mt-2 text-sm text-[#c9a66b]">
                      {order.payment_status}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 border-t border-white/10 pt-7 text-center">
          <Link
            href="/"
            className="text-xs tracking-widest text-[#c9a66b] hover:text-white"
          >
            SAVORA ← BACK TO HOMEPAGE
          </Link>
        </div>
      </div>
    </main>
  );
}
