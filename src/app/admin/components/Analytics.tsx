
"use client";

export type AnalyticsPeriod = "daily" | "weekly" | "monthly";

type AnalyticsProps = {
  [key: string]: any;
};

export default function Analytics(props: AnalyticsProps) {
  const {
    cardClass,
    analyticsPeriod,
    setAnalyticsPeriod,
    fetchOrders,
    ordersRefreshing,
    ordersLoading,
    analytics,
    currency,
    orders,
  } = props;

  return (
    <section>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-[#c6aa79] text-xs tracking-[4px]">
            BUSINESS PERFORMANCE
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-3">
            Sales Analytics
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Understand completed sales, popular dishes and order trends.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["daily", "Today"],
              ["weekly", "This Week"],
              ["monthly", "This Month"],
            ] as [AnalyticsPeriod, string][]
          ).map(([period, label]) => (
            <button
              key={period}
              onClick={() => setAnalyticsPeriod(period)}
              className={`px-4 py-2.5 rounded-xl text-sm border transition ${
                analyticsPeriod === period
                  ? "bg-[#c6aa79] text-[#171713] border-[#c6aa79] font-semibold"
                  : "border-[#c6aa79]/30 text-gray-400 hover:text-[#c6aa79]"
              }`}
            >
              {label}
            </button>
          ))}

          <button
            onClick={() => fetchOrders(true)}
            disabled={ordersRefreshing}
            className="px-4 py-2.5 rounded-xl text-sm border border-[#c6aa79]/30 text-[#c6aa79] disabled:opacity-50"
          >
            {ordersRefreshing ? "Refreshing..." : "↻ Refresh"}
          </button>
        </div>
      </div>

      {ordersLoading ? (
        <div className={`${cardClass} text-center text-gray-400`}>
          Loading analytics...
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className={cardClass}>
              <p className="text-sm text-gray-400">Completed Sales</p>
              <p className="text-2xl md:text-3xl font-serif text-green-400 mt-4 break-words">
                {currency(analytics.revenue)}
              </p>
              <p className="text-xs text-gray-500 mt-3">
                {analytics.revenueChange >= 0 ? "↑" : "↓"}{" "}
                {Math.abs(analytics.revenueChange).toFixed(1)}% vs
                previous period
              </p>
            </div>

            <div className={cardClass}>
              <p className="text-sm text-gray-400">Completed Orders</p>
              <p className="text-3xl font-serif text-[#c6aa79] mt-4">
                {analytics.orderCount}
              </p>
              <p className="text-xs text-gray-500 mt-3">
                In selected period
              </p>
            </div>

            <div className={cardClass}>
              <p className="text-sm text-gray-400">
                Average Order Value
              </p>
              <p className="text-2xl md:text-3xl font-serif mt-4 break-words">
                {currency(analytics.averageOrder)}
              </p>
              <p className="text-xs text-gray-500 mt-3">
                Sales divided by completed orders
              </p>
            </div>

            <div className={cardClass}>
              <p className="text-sm text-gray-400">Items Sold</p>
              <p className="text-3xl font-serif text-purple-400 mt-4">
                {analytics.unitsSold}
              </p>
              <p className="text-xs text-gray-500 mt-3">
                Units in completed orders this period
              </p>
            </div>
          </div>

          <div className="grid xl:grid-cols-3 gap-5 mt-6">
            <div className={`${cardClass} xl:col-span-2`}>
              <p className="text-[#c6aa79] text-xs tracking-[3px]">
                REVENUE TREND
              </p>
              <h3 className="text-xl sm:text-2xl font-serif mt-2">
                Last 7 Days
              </h3>

              <div className="h-56 min-w-0 flex items-end gap-2 sm:gap-5 mt-8 border-b border-white/10 pb-2">
                {analytics.lastSevenDays.map((day: any, index: number) => (
                  <div
                    key={`${day.label}-${index}`}
                    className="flex-1 h-full flex flex-col justify-end items-center gap-2 min-w-0"
                  >
                    <span className="text-[10px] text-gray-400 text-center break-all">
                      {day.amount > 0 ? currency(day.amount) : "—"}
                    </span>

                    <div
                      className="w-full max-w-12 rounded-t-md bg-[#c6aa79]/80 hover:bg-[#ddc397] transition-all min-h-1"
                      style={{
                        height: `${Math.max(
                          day.amount > 0 ? 5 : 1,
                          (day.amount / analytics.maxDailyRevenue) * 100
                        )}%`,
                      }}
                      title={`${day.label}: ${currency(day.amount)}`}
                    />

                    <span className="text-xs text-gray-500">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-500 mt-4">
                Revenue is counted only when an order status is Completed.
              </p>
            </div>

            <div className={cardClass}>
              <p className="text-[#c6aa79] text-xs tracking-[3px]">
                ORDER STATUS
              </p>
              <h3 className="text-xl sm:text-2xl font-serif mt-2">
                Order Breakdown
              </h3>

              <div className="space-y-5 mt-7">
                {analytics.statusCounts.map((item: any) => {
                  const percentage = orders.length
                    ? (item.count / orders.length) * 100
                    : 0;

                  const barColor =
                    item.status === "Pending"
                      ? "bg-yellow-400"
                      : item.status === "Preparing"
                        ? "bg-blue-400"
                        : item.status === "Ready"
                          ? "bg-purple-400"
                          : "bg-green-400";

                  return (
                    <div key={item.status}>
                      <div className="flex justify-between gap-3 text-sm mb-2">
                        <span className="text-gray-400">
                          {item.status}
                        </span>
                        <span className="text-[#c6aa79]">
                          {item.count}
                        </span>
                      </div>

                      <div className="w-full h-2 bg-[#11120f] rounded-full overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded-full`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 pt-5 border-t border-white/10">
                <p className="text-xs text-gray-500">
                  ORDERS NEEDING ATTENTION
                </p>
                <p className="text-3xl font-serif text-yellow-400 mt-2">
                  {analytics.pendingOrders}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Currently pending
                </p>
              </div>
            </div>
          </div>

          <div className={`${cardClass} mt-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[#c6aa79] text-xs tracking-[3px]">
                  MENU PERFORMANCE
                </p>
                <h3 className="text-xl sm:text-2xl font-serif mt-2">
                  Top Selling Dishes
                </h3>
              </div>

              <span className="text-xs text-gray-500">
                Based on completed orders in selected period
              </span>
            </div>

            {analytics.topDishes.length === 0 ? (
              <p className="text-sm text-gray-500 mt-6">
                No completed order items available in this period.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-500 border-b border-white/10">
                    <tr>
                      <th className="py-3 pr-4">Dish</th>
                      <th className="py-3 px-4">Units Sold</th>
                      <th className="py-3 pl-4 text-right">
                        Sales Value
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {analytics.topDishes.map((dish: any, index: number) => (
                      <tr
                        key={dish.name}
                        className="border-b border-white/5 last:border-0"
                      >
                        <td className="py-4 pr-4">
                          <span className="text-[#c6aa79] mr-2">
                            #{index + 1}
                          </span>
                          {dish.name}
                        </td>

                        <td className="py-4 px-4">
                          {dish.quantity}
                        </td>

                        <td className="py-4 pl-4 text-right text-[#c6aa79] whitespace-nowrap">
                          {currency(dish.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
