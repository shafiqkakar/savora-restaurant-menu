
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type OrderItem = {
  id: number;
  item_name: string;
  quantity: number;
  price: number | string;
};

type Order = {
  id: number;
  customer_name: string;
  address: string;
  total_amount: number | string;
  status: string | null;
  created_at: string;
  items: OrderItem[];
};

type Filter = "All" | "Pending" | "Preparing" | "Ready" | "Completed";

export default function WaiterDashboard() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<Filter>("All");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/orders", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "Pending").length,
      preparing: orders.filter((order) => order.status === "Preparing").length,
      ready: orders.filter((order) => order.status === "Ready").length,
      completed: orders.filter((order) => order.status === "Completed").length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filter === "All") return orders;

    return orders.filter((order) => {
      return (order.status || "Pending") === filter;
    });
  }, [orders, filter]);

  async function markCompleted(orderId: number) {
    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");

      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          orderId,
          status: "Completed",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to complete this order.");
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: "Completed" }
            : order
        )
      );

      setSuccess(`Order #${orderId} marked as completed.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleLogout() {
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      setError("Unable to logout. Please try again.");
    }
  }

  function formatDate(date: string) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString();
  }

  function formatPrice(price: number | string) {
    const amount = Number(price);

    return `Rs. ${Number.isFinite(amount) ? amount.toLocaleString("en-PK") : "0"}`;
  }

  function statusStyle(status: string | null) {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "Ready":
        return "bg-blue-100 text-blue-700";
      case "Preparing":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  const filters: Filter[] = [
    "All",
    "Pending",
    "Preparing",
    "Ready",
    "Completed",
  ];

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#242424]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] text-[#a47b42]">
              SAVORA
            </p>
            <h1 className="mt-1 text-2xl font-bold">Waiter Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              View customer orders and update completed orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadOrders}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
            >
              Refresh
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-[#242424] px-4 py-2 text-sm font-medium text-white hover:bg-black"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Total Orders", value: counts.total },
            { label: "Pending", value: counts.pending },
            { label: "Preparing", value: counts.preparing },
            { label: "Ready", value: counts.ready },
            { label: "Completed", value: counts.completed },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-2 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </section>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Customer Orders</h2>
              <p className="mt-1 text-sm text-gray-500">
                Check order details and mark completed orders.
              </p>
            </div>

            <span className="rounded-full bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
              {filteredOrders.length} orders
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === item
                    ? "bg-[#242424] text-white"
                    : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          {loading ? (
            <div className="mt-8 rounded-xl bg-white p-10 text-center text-gray-500">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-10 text-center">
              <h3 className="font-semibold">No orders found</h3>
              <p className="mt-2 text-sm text-gray-500">
                There are no orders in this category right now.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-gray-400">
                        ORDER
                      </p>
                      <h3 className="mt-1 text-xl font-bold">
                        #{order.id}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                        order.status
                      )}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 border-b border-gray-100 pb-4 text-sm">
                    <p>
                      <span className="font-semibold">Customer:</span>{" "}
                      {order.customer_name || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold">Address:</span>{" "}
                      {order.address || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold">Date:</span>{" "}
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <div className="py-4">
                    <h4 className="mb-3 text-sm font-bold">Order Items</h4>

                    {order.items?.length ? (
                      <div className="space-y-3">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <span className="text-gray-700">
                              {item.item_name} × {item.quantity}
                            </span>
                            <span className="font-medium">
                              {formatPrice(
                                Number(item.price) * item.quantity
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No item details available.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-500">Order Total</p>
                      <p className="mt-1 text-lg font-bold">
                        {formatPrice(order.total_amount)}
                      </p>
                    </div>

                    {order.status === "Ready" ? (
                      <button
                        onClick={() => markCompleted(order.id)}
                        disabled={updatingId === order.id}
                        className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingId === order.id
                          ? "Updating..."
                          : "Mark Completed"}
                      </button>
                    ) : order.status === "Completed" ? (
                      <span className="text-sm font-semibold text-green-700">
                        Order Completed
                      </span>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
