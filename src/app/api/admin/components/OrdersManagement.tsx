
"use client";

type OrdersManagementProps = {
  [key: string]: any;
};

export default function OrdersManagement(props: OrdersManagementProps) {
  const {
    cardClass,
    inputClass,
    orderStats,
    currency,
    ordersSearch,
    setOrdersSearch,
    ordersStatusFilter,
    setOrdersStatusFilter,
    ORDER_STATUSES,
    filteredOrders,
    orders,
    ordersLoading,
    ordersRefreshing,
    fetchOrders,
    statusStyle,
    formatDate,
    setSelectedOrder,
    updatingOrderId,
    handleOrderStatusChange,
  } = props;

  return (
    <section>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-[#c6aa79] text-xs tracking-[4px]">
            CUSTOMER ORDERS
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-3">
            Orders Management
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            View customer orders and manage their progress.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={ordersRefreshing}
          className="border border-[#c6aa79]/30 text-[#c6aa79] px-5 py-3 rounded-xl text-sm disabled:opacity-50"
        >
          {ordersRefreshing ? "Refreshing..." : "↻ Refresh Orders"}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Total Orders",
            value: orderStats.total,
            color: "text-[#c6aa79]",
          },
          {
            label: "Pending",
            value: orderStats.pending,
            color: "text-yellow-400",
          },
          {
            label: "Preparing",
            value: orderStats.preparing,
            color: "text-blue-400",
          },
          {
            label: "Completed",
            value: orderStats.completed,
            color: "text-green-400",
          },
        ].map((card) => (
          <div key={card.label} className={cardClass}>
            <p className="text-sm text-gray-400">{card.label}</p>
            <h3 className={`text-3xl font-serif mt-4 ${card.color}`}>
              {ordersLoading ? "..." : card.value}
            </h3>
          </div>
        ))}
      </div>

      <div className={`${cardClass} mb-8`}>
        <p className="text-xs text-gray-500 tracking-widest">
          COMPLETED ORDERS REVENUE
        </p>
        <h3 className="text-3xl font-serif text-green-400 mt-3">
          {currency(orderStats.revenue)}
        </h3>
        <p className="text-xs text-gray-500 mt-2">
          Calculated from completed orders only.
        </p>
      </div>

      {/* SEARCH AND FILTER */}
      <div className={`${cardClass} mb-6`}>
        <div className="grid md:grid-cols-2 gap-4">
          <input
            value={ordersSearch}
            onChange={(e) => setOrdersSearch(e.target.value)}
            placeholder="Search order ID, customer, phone or dish..."
            className={inputClass}
          />

          <select
            value={ordersStatusFilter}
            onChange={(e) => setOrdersStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">All Order Statuses</option>
            {ORDER_STATUSES.map((status: string) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-between items-center mt-4 gap-3">
          <p className="text-xs text-gray-500">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>

          {(ordersSearch || ordersStatusFilter !== "all") && (
            <button
              onClick={() => {
                setOrdersSearch("");
                setOrdersStatusFilter("all");
              }}
              className="text-xs text-[#c6aa79] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* ORDERS LIST */}
      {ordersLoading ? (
        <div className={`${cardClass} text-center text-gray-400`}>
          Loading customer orders...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className={`${cardClass} text-center`}>
          <p className="text-4xl">🛍</p>
          <h3 className="text-xl font-serif mt-4">No Orders Found</h3>
          <p className="text-sm text-gray-500 mt-2">
            New customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order: any) => (
            <article
              key={order.id}
              className="bg-[#1c1d18] border border-[#c6aa79]/15 rounded-2xl overflow-hidden"
            >
              <div className="p-5 md:p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-xl font-serif">
                      Order #{order.id}
                    </h3>

                    <span
                      className={`text-xs px-3 py-1.5 rounded-full border ${statusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mt-2">
                    {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="md:text-right">
                  <p className="text-xs text-gray-500">ORDER TOTAL</p>
                  <p className="text-2xl text-[#c6aa79] font-serif mt-1">
                    {currency(Number(order.total_amount) || 0)}
                  </p>

                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="mt-3 border border-[#c6aa79]/40 text-[#c6aa79] px-4 py-2 rounded-lg text-xs hover:bg-[#c6aa79]/10"
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="p-5 md:p-6 grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-[#c6aa79] text-xs tracking-widest mb-4">
                    CUSTOMER INFORMATION
                  </p>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500">
                        Customer Name
                      </p>
                      <p className="text-sm mt-1">
                        {order.customer_name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Phone Number
                      </p>
                      <p className="text-sm mt-1">{order.phone}</p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Delivery Address
                      </p>
                      <p className="text-sm mt-1 break-words">
                        {order.address}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-[#c6aa79] text-xs tracking-widest mb-4">
                    ORDERED ITEMS
                  </p>

                  <div className="space-y-3">
                    {order.items.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex justify-between gap-3 border-b border-white/5 pb-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium">
                            {item.item_name}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Quantity: {item.quantity} ×{" "}
                            {currency(Number(item.price) || 0)}
                          </p>
                        </div>

                        <p className="text-sm text-[#c6aa79] whitespace-nowrap">
                          {currency(
                            Number(item.price) * item.quantity
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between mt-4 pt-3 border-t border-white/10">
                    <span className="text-sm text-gray-400">
                      Total Amount
                    </span>

                    <span className="text-lg font-semibold text-[#c6aa79]">
                      {currency(Number(order.total_amount) || 0)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 md:p-6 bg-[#151612] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-gray-500 tracking-widest">
                    UPDATE ORDER STATUS
                  </p>

                  <p className="text-sm text-gray-300 mt-1">
                    Current status: {order.status}
                  </p>
                </div>

                <select
                  value={order.status}
                  disabled={updatingOrderId === order.id}
                  onChange={(e) =>
                    handleOrderStatusChange(
                      order.id,
                      e.target.value
                    )
                  }
                  className="w-full sm:w-56 bg-[#11120f] border border-[#c6aa79]/30 rounded-xl p-3 text-sm outline-none focus:border-[#c6aa79] disabled:opacity-50"
                >
                  {ORDER_STATUSES.map((status: string) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
