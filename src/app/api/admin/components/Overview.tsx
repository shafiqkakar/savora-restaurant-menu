
"use client";

type StatCard = {
  label: string;
  value: string | number;
  description: string;
  icon: string;
  color: string;
};

type OrderStats = {
  total: number;
  pending: number;
  preparing: number;
  ready: number;
  completed: number;
  revenue: number;
};

type MenuStats = {
  total: number;
  totalValue: number;
  averagePrice: number;
  imageCount: number;
  withoutImage: number;
  highestPrice: number;
  lowestPrice: number;
  categoryCount: number;
};

type Activity = {
  id: number;
  title: string;
  detail: string;
  time: string;
};

type OverviewProps = {
  statCards: StatCard[];
  cardClass: string;
  orderStats: OrderStats;
  stats: MenuStats;
  activities: Activity[];
  ordersLoading: boolean;
  refreshing: boolean;
  ordersRefreshing: boolean;
  currency: (amount: number) => string;
  fetchMenu: (showMessage?: boolean) => void;
  fetchOrders: (showMessage?: boolean) => void;
  navigate: (tab: "overview" | "menu" | "orders" | "analytics" | "security" | "settings") => void;
  setFilter: (value: string) => void;
  setCategoryFilter: (value: string) => void;
  setSearchTerm: (value: string) => void;
  resetForm: () => void;
};

export default function Overview({
  statCards,
  cardClass,
  orderStats,
  stats,
  activities,
  ordersLoading,
  refreshing,
  ordersRefreshing,
  currency,
  fetchMenu,
  fetchOrders,
  navigate,
  setFilter,
  setCategoryFilter,
  setSearchTerm,
  resetForm,
}: OverviewProps) {
  return (
    <section>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-[#c6aa79] text-xs tracking-[4px]">
            DASHBOARD OVERVIEW
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-3">
            Welcome to SAVORA
          </h2>
          <p className="text-gray-500 mt-2 text-sm">
            Your restaurant management at a glance.
          </p>
        </div>

        <button
          onClick={() => {
            fetchMenu(true);
            fetchOrders(true);
          }}
          disabled={refreshing || ordersRefreshing}
          className="border border-[#c6aa79]/30 text-[#c6aa79] px-5 py-3 rounded-xl text-sm hover:bg-[#c6aa79]/10 disabled:opacity-50"
        >
          {refreshing || ordersRefreshing
            ? "Refreshing..."
            : "↻ Refresh Dashboard"}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-5">
        {statCards.map((card) => (
          <div key={card.label} className={cardClass}>
            <div className="flex justify-between items-center gap-2">
              <p className="text-gray-400 text-sm">{card.label}</p>
              <span className={`text-2xl ${card.color}`}>
                {card.icon}
              </span>
            </div>
            <h3 className="text-2xl md:text-3xl font-serif mt-6 break-words">
              {card.value}
            </h3>
            <p className="text-xs text-gray-500 mt-3">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      {/* ORDER OVERVIEW */}
      <div className="mt-8">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <div>
            <p className="text-[#c6aa79] text-xs tracking-[3px]">
              ORDER MANAGEMENT
            </p>
            <h3 className="text-xl sm:text-2xl font-serif mt-2">
              Order Overview
            </h3>
          </div>

          <button
            onClick={() => navigate("orders")}
            className="text-sm text-[#c6aa79] hover:underline"
          >
            View All Orders →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              label: "Total Orders",
              value: orderStats.total,
              color: "text-[#c6aa79]",
            },
            {
              label: "Pending Orders",
              value: orderStats.pending,
              color: "text-yellow-400",
            },
            {
              label: "Preparing Orders",
              value: orderStats.preparing,
              color: "text-blue-400",
            },
            {
              label: "Completed Orders",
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

        <div className={`${cardClass} mt-5`}>
          <p className="text-gray-400 text-sm">
            REVENUE FROM COMPLETED ORDERS
          </p>
          <p className="text-2xl text-green-400 font-serif mt-3">
            {currency(orderStats.revenue)}
          </p>
        </div>
      </div>

      {/* MENU INSIGHTS */}
      <div className="grid lg:grid-cols-2 gap-5 mt-8">
        <div className={cardClass}>
          <p className="text-[#c6aa79] text-xs tracking-[3px]">
            MENU INSIGHTS
          </p>
          <h3 className="text-xl sm:text-2xl font-serif mt-2">
            Menu overview
          </h3>

          <div className="space-y-5 mt-7">
            {[
              ["Highest priced dish", currency(stats.highestPrice)],
              ["Lowest priced dish", currency(stats.lowestPrice)],
              ["Total categories", String(stats.categoryCount)],
              ["Items with images", String(stats.imageCount)],
              ["Items without images", String(stats.withoutImage)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-3 border-b border-white/10 pb-4 last:border-0"
              >
                <span className="text-sm text-gray-400">{label}</span>
                <span className="text-sm font-semibold text-[#c6aa79]">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate("menu")}
            className="mt-7 w-full border border-[#c6aa79]/30 text-[#c6aa79] py-3 rounded-xl text-sm hover:bg-[#c6aa79]/10"
          >
            Open Menu Management →
          </button>
        </div>

        <div className={cardClass}>
          <p className="text-[#c6aa79] text-xs tracking-[3px]">
            IMAGE COMPLETION
          </p>
          <h3 className="text-xl sm:text-2xl font-serif mt-2">
            Menu photography
          </h3>

          <div className="mt-8">
            <div className="flex justify-between text-sm mb-3">
              <span className="text-gray-400">Images available</span>
              <span className="text-[#c6aa79]">
                {stats.total > 0
                  ? Math.round((stats.imageCount / stats.total) * 100)
                  : 0}
                %
              </span>
            </div>

            <div className="w-full h-3 bg-[#11120f] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#c6aa79] rounded-full transition-all"
                style={{
                  width: `${
                    stats.total > 0
                      ? (stats.imageCount / stats.total) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <p className="text-xs text-gray-500 mt-4">
              {stats.imageCount} of {stats.total} menu items have an image.
            </p>
          </div>

          {stats.withoutImage > 0 && (
            <button
              onClick={() => {
                setFilter("all");
                setCategoryFilter("all");
                setSearchTerm("");
                navigate("menu");
              }}
              className="mt-7 w-full border border-orange-400/30 text-orange-300 py-3 rounded-xl text-sm hover:bg-orange-400/10"
            >
              Review Menu Images →
            </button>
          )}

          {stats.withoutImage === 0 && stats.total > 0 && (
            <p className="mt-7 text-sm text-green-400">
              ✓ Every menu item has an image.
            </p>
          )}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className={`${cardClass} mt-8`}>
        <p className="text-[#c6aa79] text-xs tracking-[3px]">
          QUICK ACTIONS
        </p>
        <h3 className="text-xl sm:text-2xl font-serif mt-2">
          Manage your restaurant
        </h3>

        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <button
            onClick={() => {
              resetForm();
              navigate("menu");
            }}
            className="text-left p-5 rounded-xl bg-[#c6aa79] text-[#171713] hover:bg-[#ddc397]"
          >
            <span className="text-2xl">＋</span>
            <p className="font-semibold mt-3">Add New Menu Item</p>
            <p className="text-xs mt-1 opacity-70">
              Create a new restaurant menu entry
            </p>
          </button>

          <button
            onClick={() => navigate("menu")}
            className="text-left p-5 rounded-xl border border-[#c6aa79]/30 hover:bg-white/5"
          >
            <span className="text-2xl text-[#c6aa79]">☷</span>
            <p className="font-semibold mt-3">Manage Menu</p>
            <p className="text-xs text-gray-500 mt-1">
              Edit, search and delete menu items
            </p>
          </button>

          <button
            onClick={() => navigate("orders")}
            className="text-left p-5 rounded-xl border border-[#c6aa79]/30 hover:bg-white/5"
          >
            <span className="text-2xl text-[#c6aa79]">🛍</span>
            <p className="font-semibold mt-3">Manage Orders</p>
            <p className="text-xs text-gray-500 mt-1">
              Review customer orders and update status
            </p>
          </button>
        </div>
      </div>

      {/* ACTIVITY */}
      <div className={`${cardClass} mt-8`}>
        <p className="text-[#c6aa79] text-xs tracking-[3px]">
          ACTIVITY LOG
        </p>
        <h3 className="text-xl font-serif mt-2">Recent Activity</h3>

        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 mt-6">
            No recent activity in this session.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex justify-between gap-4 border-b border-white/5 pb-4 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {activity.detail}
                  </p>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {activity.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
