
"use client";

import type { Dispatch, SetStateAction } from "react";

export type Tab =
  | "overview"
  | "menu"
  | "orders"
  | "analytics"
  | "security"
  | "settings"
  | "staff";


export type NavigationItem = {
  id: Tab;
  label: string;
  icon: string;
};

type SidebarProps = {
  navigation: NavigationItem[];
  activeTab: Tab;
  sidebarOpen: boolean;
  setSidebarOpen: Dispatch<SetStateAction<boolean>>;
  pendingOrders: number;
  navigate: (tab: Tab) => void;
  onViewWebsite: () => void;
  onLogout: () => void;
};

export default function Sidebar({
  navigation,
  activeTab,
  sidebarOpen,
  setSidebarOpen,
  pendingOrders,
  navigate,
  onViewWebsite,
  onLogout,
}: SidebarProps) {
  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        id="savora-admin-sidebar"
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 w-[min(86vw,300px)] overflow-y-auto bg-[#191a16] border-r border-[#c6aa79]/15 p-5 sm:p-6 transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:z-auto lg:w-[260px] lg:min-h-screen lg:h-screen lg:sticky lg:top-0 lg:shrink-0`}
      >
        <div className="mb-8 lg:mb-12">
          <p className="text-[#c6aa79] tracking-[6px] text-xl font-semibold">
            SAVORA
          </p>
          <p className="text-gray-500 text-xs tracking-[2px] mt-2">
            RESTAURANT MANAGEMENT
          </p>
        </div>

        <p className="text-[10px] text-gray-500 tracking-[3px] mb-4">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-sm text-left transition ${
                activeTab === item.id
                  ? "bg-[#c6aa79] text-[#171713] font-semibold shadow-lg"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>

              {item.id === "orders" && pendingOrders > 0 && (
                <span className="ml-auto text-xs bg-red-500 text-white rounded-full px-2 py-1">
                  {pendingOrders}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-8 lg:mt-12 border-t border-white/10 pt-6">
          <p className="text-[10px] text-gray-500 tracking-[3px] mb-4">
            QUICK LINKS
          </p>

          <button
            onClick={onViewWebsite}
            className="w-full text-left text-sm text-gray-400 hover:text-[#c6aa79] py-3"
          >
            ↗ View Website
          </button>

          <button
            onClick={onLogout}
            className="w-full text-left text-sm text-red-400 hover:text-red-300 py-3"
          >
            ↗ Sign Out
          </button>
        </div>

        <div className="mt-8 lg:mt-12 p-4 rounded-xl bg-[#25251f] border border-[#c6aa79]/15">
          <p className="text-[#c6aa79] text-xs tracking-widest">
            SAVORA ADMIN
          </p>
          <p className="text-gray-400 text-xs mt-2">
            Secure management workspace
          </p>

          <div className="flex items-center gap-2 mt-4">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-xs text-gray-400">Session active</span>
          </div>
        </div>
      </aside>
    </>
  );
}
