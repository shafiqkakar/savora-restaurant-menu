
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Sidebar, { type Tab, type NavigationItem } from "./components/Sidebar";
import Overview from "./components/Overview";
import MenuManagement, {
  type MenuItem,
  type DishImageResult,
  type SortOption,
} from "./components/MenuManagement";
import Analytics, { type AnalyticsPeriod } from "./components/Analytics";
import OrdersManagement from "./components/OrdersManagement";
import Security from "./components/Security";
import Settings from "./components/Settings";
import OrderDetailsModal, {
  type SelectedOrder,
} from "./components/OrderDetailsModal";
import StaffManagement from "./components/StaffManagement";

type OrderItem = {
  id: number;
  order_id: number;
  menu_item_id: number | null;
  item_name: string;
  quantity: number;
  price: number | string;
};

type OrderStatus = "Pending" | "Preparing" | "Ready" | "Completed";

type Order = {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  total_amount: number | string;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
};

type Activity = {
  id: number;
  title: string;
  detail: string;
  time: string;
};


const DEFAULT_CATEGORIES = [
  "Burgers", "Pizza", "Pasta", "Sandwiches", "Fast Food",
  "BBQ", "Drinks", "Desserts", "Salads", "Breakfast",
  "Uncategorized",
];

const ORDER_STATUSES: OrderStatus[] = [
  "Pending", "Preparing", "Ready", "Completed",
];

const inputClass =
  "w-full min-w-0 bg-[#11120f] border border-white/10 rounded-xl p-3 text-base sm:text-sm outline-none focus:border-[#c6aa79] focus:ring-2 focus:ring-[#c6aa79]/20";

const cardClass =
  "min-w-0 bg-[#1c1d18] border border-[#c6aa79]/15 rounded-2xl p-4 sm:p-5 md:p-6";

export default function AdminDashboard() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Menu form
  const [items, setItems] = useState<MenuItem[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [category, setCategory] = useState("Uncategorized");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [autoImageLoading, setAutoImageLoading] = useState(false);
  const [manualImage, setManualImage] = useState(false);
  const [imageResults, setImageResults] = useState<DishImageResult[]>([]);
  const [selectedImageName, setSelectedImageName] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [updatingAvailabilityId, setUpdatingAvailabilityId] =
    useState<number | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersRefreshing, setOrdersRefreshing] = useState(false);
  const [ordersSearch, setOrdersSearch] = useState("");
  const [ordersStatusFilter, setOrdersStatusFilter] = useState("all");
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<SelectedOrder | null>(null);
  const [analyticsPeriod, setAnalyticsPeriod] =
    useState<AnalyticsPeriod>("weekly");

  // Notifications and activity
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activities, setActivities] = useState<Activity[]>([]);

  // Security
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function currency(value: number) {
    return `PKR ${(Number(value) || 0).toLocaleString("en-PK", {
      maximumFractionDigits: 2,
    })}`;
  }

  function formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return date.toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function addActivity(title: string, detail: string) {
    setActivities((previous) =>
      [{
        id: Date.now(),
        title,
        detail,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }, ...previous].slice(0, 8)
    );
  }

  function statusStyle(status: OrderStatus) {
    switch (status) {
      case "Pending":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
      case "Preparing":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Ready":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "Completed":
        return "bg-green-500/10 text-green-400 border-green-500/20";
    }
  }

  // Load menu
  async function fetchMenu(showRefresh = false) {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await fetch("/api/menu", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load menu.");
      }

      setItems(
        (Array.isArray(data.menuItems) ? data.menuItems : []).map(
          (item: MenuItem) => ({
            ...item,
            is_available: item.is_available !== false,
          })
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Load orders
  async function fetchOrders(showRefresh = false) {
    try {
      if (showRefresh) setOrdersRefreshing(true);
      else setOrdersLoading(true);

      const response = await fetch("/api/orders", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load orders.");
      }

      setOrders(
        (Array.isArray(data.orders) ? data.orders : []).map(
          (order: Order) => ({
            ...order,
            items: Array.isArray(order.items) ? order.items : [],
          })
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setOrdersLoading(false);
      setOrdersRefreshing(false);
    }
  }

  async function handleOrderStatusChange(
    orderId: number,
    status: OrderStatus
  ) {
    setUpdatingOrderId(orderId);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );

      setSelectedOrder((previous) =>
        previous?.id === orderId ? { ...previous, status } : previous
      );

      setMessage(`Order #${orderId} updated to ${status}.`);
      addActivity("Order status updated", `Order #${orderId} · ${status}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update order.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  // Toggle menu item availability
  async function handleAvailabilityToggle(item: MenuItem) {
    const newAvailability = item.is_available === false;

    setUpdatingAvailabilityId(item.id);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/menu", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          is_available: newAvailability,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update item availability."
        );
      }

      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? { ...current, is_available: newAvailability }
            : current
        )
      );

      setMessage(
        newAvailability
          ? `${item.name} is now available.`
          : `${item.name} is now unavailable.`
      );

      addActivity(
        newAvailability ? "Dish made available" : "Dish made unavailable",
        item.name
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update item availability."
      );
    } finally {
      setUpdatingAvailabilityId(null);
    }
  }

  useEffect(() => {
    fetchMenu();
  }, []);

  useEffect(() => {
    if (
      activeTab === "orders" ||
      activeTab === "overview" ||
      activeTab === "analytics"
    ) {
      fetchOrders();
    }
  }, [activeTab]);

  useEffect(() => {
    if (!sidebarOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSidebarOpen(false);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [sidebarOpen]);

  // Automatic dish image search
  useEffect(() => {
    if (editingId !== null || manualImage) {
      setAutoImageLoading(false);
      return;
    }

    const dishName = name.trim();

    if (!dishName) {
      setAutoImageLoading(false);
      setImageUrl("");
      setPreviewUrl("");
      setImageResults([]);
      setSelectedImageName("");
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setAutoImageLoading(true);
      setImageUrl("");
      setPreviewUrl("");
      setImageResults([]);
      setSelectedImageName("");

      try {
        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(dishName)}`
        );

        if (!response.ok) throw new Error("Image service unavailable.");

        const data: {
          meals?: Array<{
            idMeal?: string;
            strMeal?: string;
            strMealThumb?: string;
          }> | null;
        } = await response.json();

        const results: DishImageResult[] = (data.meals || [])
          .filter(
            (
              meal
            ): meal is {
              idMeal: string;
              strMeal: string;
              strMealThumb: string;
            } => Boolean(meal.idMeal && meal.strMeal && meal.strMealThumb)
          )
          .map((meal) => ({
            idMeal: meal.idMeal,
            strMeal: meal.strMeal,
            strMealThumb: meal.strMealThumb,
          }));

        const normalize = (value: string) =>
          value.toLowerCase().replace(/[^a-z0-9]/g, "");

        const exactMatch = results.find(
          (meal) => normalize(meal.strMeal) === normalize(dishName)
        );

        if (!cancelled) {
          setImageResults(results);

          if (exactMatch) {
            setImageUrl(exactMatch.strMealThumb);
            setPreviewUrl(exactMatch.strMealThumb);
            setSelectedImageName(exactMatch.strMeal);
            setMessage("Exact dish image found and selected!");
            setError("");
          } else if (results.length > 0) {
            setMessage("Choose the correct image from the suggestions.");
            setError("");
          } else {
            setMessage("");
            setError("No automatic image found. Please upload an image.");
          }
        }
      } catch {
        if (!cancelled) {
          setImageUrl("");
          setPreviewUrl("");
          setImageResults([]);
          setSelectedImageName("");
          setError("Automatic image search is unavailable. Upload manually.");
        }
      } finally {
        if (!cancelled) setAutoImageLoading(false);
      }
    }, 800);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [name, editingId, manualImage]);

  // Categories
  const categories = useMemo(() => {
    const existing = items
      .map((item) => item.category?.trim())
      .filter((value): value is string => Boolean(value));

    return Array.from(new Set([...DEFAULT_CATEGORIES, ...existing])).sort(
      (a, b) => {
        if (a === "Uncategorized") return 1;
        if (b === "Uncategorized") return -1;
        return a.localeCompare(b);
      }
    );
  }, [items]);

  // Menu statistics
  const stats = useMemo(() => {
    const total = items.length;
    const totalValue = items.reduce(
      (sum, item) => sum + (Number(item.price) || 0),
      0
    );
    const imageCount = items.filter((item) => Boolean(item.image_url)).length;
    const highestPrice = items.reduce(
      (highest, item) => Math.max(highest, Number(item.price) || 0),
      0
    );
    const lowestPrice = total
      ? items.reduce(
          (lowest, item) => Math.min(lowest, Number(item.price) || 0),
          Number(items[0].price) || 0
        )
      : 0;

    return {
      total,
      totalValue,
      averagePrice: total ? totalValue / total : 0,
      imageCount,
      withoutImage: total - imageCount,
      highestPrice,
      lowestPrice,
      categoryCount: new Set(
        items.map((item) => item.category?.trim() || "Uncategorized")
      ).size,
    };
  }, [items]);

  // Order statistics
  const orderStats = useMemo(() => {
    const count = (status: OrderStatus) =>
      orders.filter((order) => order.status === status).length;

    return {
      total: orders.length,
      pending: count("Pending"),
      preparing: count("Preparing"),
      ready: count("Ready"),
      completed: count("Completed"),
      revenue: orders
        .filter((order) => order.status === "Completed")
        .reduce(
          (sum, order) => sum + (Number(order.total_amount) || 0),
          0
        ),
    };
  }, [orders]);

  // Analytics
  const analytics = useMemo(() => {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    let periodStart = new Date(startOfDay);

    if (analyticsPeriod === "weekly") {
      const day = (periodStart.getDay() + 6) % 7;
      periodStart.setDate(periodStart.getDate() - day);
    } else if (analyticsPeriod === "monthly") {
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const elapsed = Math.max(1, now.getTime() - periodStart.getTime());
    const previousStart = new Date(periodStart.getTime() - elapsed);

    const completedOrders = orders.filter(
      (order) => order.status === "Completed"
    );

    const currentOrders = completedOrders.filter((order) => {
      const time = new Date(order.created_at).getTime();
      return Number.isFinite(time) &&
        time >= periodStart.getTime() &&
        time <= now.getTime();
    });

    const previousOrders = completedOrders.filter((order) => {
      const time = new Date(order.created_at).getTime();
      return Number.isFinite(time) &&
        time >= previousStart.getTime() &&
        time < periodStart.getTime();
    });

    const sumRevenue = (list: Order[]) =>
      list.reduce(
        (sum, order) => sum + (Number(order.total_amount) || 0),
        0
      );

    const revenue = sumRevenue(currentOrders);
    const previousRevenue = sumRevenue(previousOrders);

    const revenueChange = previousRevenue > 0
      ? ((revenue - previousRevenue) / previousRevenue) * 100
      : revenue > 0 ? 100 : 0;

    const unitsSold = currentOrders.reduce(
      (sum, order) =>
        sum + order.items.reduce(
          (itemSum, item) => itemSum + (Number(item.quantity) || 0),
          0
        ),
      0
    );

    const dishMap = new Map<
      string,
      { quantity: number; revenue: number }
    >();

    // Only count dishes from the selected period
    currentOrders.forEach((order) => {
      order.items.forEach((item) => {
        const current = dishMap.get(item.item_name) || {
          quantity: 0,
          revenue: 0,
        };

        current.quantity += Number(item.quantity) || 0;
        current.revenue +=
          (Number(item.price) || 0) * (Number(item.quantity) || 0);

        dishMap.set(item.item_name, current);
      });
    });

    const topDishes = Array.from(dishMap.entries())
      .map(([dishName, values]) => ({ name: dishName, ...values }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startOfDay);
      date.setDate(date.getDate() - (6 - index));

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const amount = completedOrders
        .filter((order) => {
          const time = new Date(order.created_at).getTime();
          return Number.isFinite(time) &&
            time >= date.getTime() &&
            time < nextDate.getTime();
        })
        .reduce(
          (sum, order) => sum + (Number(order.total_amount) || 0),
          0
        );

      return {
        label: date.toLocaleDateString("en-PK", { weekday: "short" }),
        amount,
      };
    });

    const maxDailyRevenue = Math.max(
      1,
      ...lastSevenDays.map((day) => day.amount)
    );

    return {
      revenue,
      previousRevenue,
      revenueChange,
      orderCount: currentOrders.length,
      averageOrder: currentOrders.length
        ? revenue / currentOrders.length
        : 0,
      unitsSold,
      topDishes,
      lastSevenDays,
      maxDailyRevenue,
      pendingOrders: orders.filter(
        (order) => order.status === "Pending"
      ).length,
      statusCounts: ORDER_STATUSES.map((status) => ({
        status,
        count: orders.filter((order) => order.status === status).length,
      })),
    };
  }, [orders, analyticsPeriod]);

  // Filter menu
  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const result = items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(term) ||
        (item.description || "").toLowerCase().includes(term) ||
        (item.category || "Uncategorized").toLowerCase().includes(term);

      const itemPrice = Number(item.price);
      const matchesPrice =
        filter === "all" ||
        (filter === "low" && itemPrice < 500) ||
        (filter === "high" && itemPrice >= 500);

      const matchesCategory =
        categoryFilter === "all" ||
        (item.category?.trim() || "Uncategorized") === categoryFilter;

      return matchesSearch && matchesPrice && matchesCategory;
    });

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case "oldest": return a.id - b.id;
        case "price-low": return Number(a.price) - Number(b.price);
        case "price-high": return Number(b.price) - Number(a.price);
        case "name": return a.name.localeCompare(b.name);
        default: return b.id - a.id;
      }
    });
  }, [items, searchTerm, filter, categoryFilter, sortBy]);

  // Filter orders
  const filteredOrders = useMemo(() => {
    const term = ordersSearch.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        String(order.id).includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        (order.phone || "").toLowerCase().includes(term) ||
        (order.address || "").toLowerCase().includes(term) ||
        order.items.some((item) =>
          item.item_name.toLowerCase().includes(term)
        );

      const matchesStatus =
        ordersStatusFilter === "all" ||
        order.status === ordersStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, ordersSearch, ordersStatusFilter]);

  // Menu form helpers
  function resetForm() {
    setEditingId(null);
    setName("");
    setPrice("");
    setDescription("");
    setImageUrl("");
    setPreviewUrl("");
    setCategory("Uncategorized");
    setManualImage(false);
    setAutoImageLoading(false);
    setImageResults([]);
    setSelectedImageName("");

    const input = document.getElementById(
      "dish-image"
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  function handleEdit(item: MenuItem) {
    setEditingId(item.id);
    setName(item.name);
    setPrice(String(item.price));
    setDescription(item.description || "");
    setImageUrl(item.image_url || "");
    setPreviewUrl(item.image_url || "");
    setCategory(item.category || "Uncategorized");
    setManualImage(false);
    setImageResults([]);
    setSelectedImageName("");
    setActiveTab("menu");
    setSidebarOpen(false);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setMessage("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setManualImage(true);
    setImageResults([]);
    setSelectedImageName("");

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setImageUrl(data.image_url);
      setPreviewUrl(data.image_url);
      setMessage("Image uploaded successfully to Cloudinary!");
    } catch (err) {
      setImageUrl("");
      setPreviewUrl("");
      setError(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (uploading || autoImageLoading) {
      setError("Please wait until image processing finishes.");
      return;
    }

    const cleanName = name.trim();
    const cleanCategory = category.trim() || "Uncategorized";
    const numericPrice = Number(price);

    if (!cleanName) {
      setError("Please enter a dish name.");
      return;
    }

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      numericPrice > 10000000
    ) {
      setError("Price must be greater than zero and cannot exceed PKR 10,000,000.");
      return;
    }

    if (cleanCategory.length > 100) {
      setError("Category cannot exceed 100 characters.");
      return;
    }

    setSubmitting(true);
    setMessage("");
    setError("");

    const isEditing = editingId !== null;

    try {
      const response = await fetch("/api/menu", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name: cleanName,
          price: numericPrice,
          description: description.trim(),
          image_url: imageUrl,
          category: cleanCategory,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Menu operation failed.");
      }

      setMessage(
        isEditing
          ? "Menu item updated successfully!"
          : "Menu item added successfully!"
      );

      addActivity(
        isEditing ? "Menu item updated" : "New menu item added",
        `${cleanName} · ${cleanCategory}`
      );

      resetForm();
      await fetchMenu();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this menu item?")) {
      return;
    }

    const deletedItem = items.find((item) => item.id === id);
    setDeletingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/menu", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not delete item.");
      }

      if (editingId === id) resetForm();

      setMessage("Menu item deleted successfully!");
      addActivity("Menu item deleted", deletedItem?.name || `Item #${id}`);
      await fetchMenu();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  }

  // Change password using Better Auth
  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 10 || newPassword.length > 128) {
      setError("New password must be 10–128 characters.");
      return;
    }

    setChangingPassword(true);

    try {
      const { error: authError } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (authError) {
        throw new Error(authError.message || "Password change failed.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      window.alert(
        "Password changed successfully. Please login again."
      );

      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  // Logout using Better Auth
  async function handleLogout() {
    try {
      await authClient.signOut();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  // Navigation
  const navigation: NavigationItem[] = [
  { id: "overview", label: "Overview", icon: "▦" },
  { id: "menu", label: "Menu Management", icon: "☷" },
  { id: "staff", label: "Staff Management", icon: "♙" },
  { id: "orders", label: "Orders Management", icon: "🛍" },
  { id: "analytics", label: "Analytics", icon: "▥" },
  { id: "security", label: "Security", icon: "◇" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

  function navigate(tab: Tab) {
    setActiveTab(tab);
    setSidebarOpen(false);
    setMessage("");
    setError("");
    if (tab !== "menu") resetForm();
  }

  // Invoice helpers
  function escapeHTML(value: unknown) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[char];
    });
  }

  function printInvoice(order: SelectedOrder) {
    const printWindow = window.open("", "_blank", "width=850,height=700");

    if (!printWindow) {
      setError("Please allow pop-ups to print the invoice.");
      return;
    }

    const rows = order.items.map((item) => `
      <tr>
        <td>${escapeHTML(item.item_name)}</td>
        <td>${item.quantity}</td>
        <td>PKR ${Number(item.price).toLocaleString("en-PK")}</td>
        <td>PKR ${(Number(item.price) * item.quantity).toLocaleString("en-PK")}</td>
      </tr>
    `).join("");

    const invoiceHTML = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SAVORA Invoice - Order #${order.id}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 40px; font-family: Arial, sans-serif; color: #25251f; background: white; }
          .invoice { max-width: 760px; margin: auto; }
          .header { display:flex; justify-content:space-between; border-bottom:3px solid #c6aa79; padding-bottom:22px; margin-bottom:28px; }
          .brand { color:#9d8050; font-size:30px; font-weight:bold; letter-spacing:7px; }
          .muted { color:#777; font-size:13px; }
          h2 { margin:0 0 8px; font-size:20px; }
          .details { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-bottom:30px; }
          .details p { margin:7px 0; font-size:14px; overflow-wrap:anywhere; }
          table { width:100%; border-collapse:collapse; margin-top:18px; }
          th { background:#f2eee6; text-align:left; padding:13px 10px; font-size:12px; }
          td { padding:13px 10px; border-bottom:1px solid #eee; font-size:13px; }
          .total { margin-top:25px; text-align:right; font-size:20px; font-weight:bold; color:#9d8050; }
          .status { display:inline-block; padding:7px 12px; background:#f2eee6; border-radius:20px; font-size:12px; }
          .footer { border-top:1px solid #ddd; margin-top:45px; padding-top:20px; text-align:center; color:#777; font-size:12px; }
          .print-button { display:block; margin:30px auto; padding:12px 25px; background:#25251f; color:white; border:0; border-radius:6px; cursor:pointer; }
          @media print { body { padding:0; } .print-button { display:none; } }
          @media(max-width:600px) { body { padding:18px; } .details { grid-template-columns:1fr; } }
        </style>
      </head>
      <body>
        <div class="invoice">
          <div class="header">
            <div>
              <div class="brand">SAVORA</div>
              <p class="muted">RESTAURANT INVOICE</p>
            </div>
            <div style="text-align:right">
              <h2>INVOICE</h2>
              <p class="muted">Order #${order.id}</p>
              <p class="muted">${escapeHTML(formatDate(order.created_at))}</p>
            </div>
          </div>
          <div class="details">
            <div>
              <h2>Customer Details</h2>
              <p><strong>Name:</strong> ${escapeHTML(order.customer_name)}</p>
              <p><strong>Phone:</strong> ${escapeHTML(order.phone)}</p>
              <p><strong>Address:</strong> ${escapeHTML(order.address)}</p>
            </div>
            <div>
              <h2>Order Information</h2>
              <p><strong>Order ID:</strong> #${order.id}</p>
              <p><strong>Date:</strong> ${escapeHTML(formatDate(order.created_at))}</p>
              <p><strong>Status:</strong> <span class="status">${escapeHTML(order.status)}</span></p>
            </div>
          </div>
          <h2>Order Items</h2>
          <table>
            <thead>
              <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div class="total">
            Total: PKR ${Number(order.total_amount).toLocaleString("en-PK", {
              maximumFractionDigits: 2,
            })}
          </div>
          <div class="footer">
            <p>Thank you for choosing SAVORA.</p>
            <p>We appreciate your order!</p>
          </div>
        </div>
        <button class="print-button" onclick="window.print()">Print Invoice</button>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  }

  const statCards = [
    {
      label: "Total Menu Items",
      value: loading ? "..." : String(stats.total),
      description: "Items currently listed",
      icon: "☷",
      color: "text-[#c6aa79]",
    },
    {
      label: "Categories",
      value: loading ? "..." : String(stats.categoryCount),
      description: "Categories in your menu",
      icon: "▤",
      color: "text-purple-400",
    },
    {
      label: "Combined Menu Value",
      value: loading ? "..." : currency(stats.totalValue),
      description: "Sum of listed item prices",
      icon: "₨",
      color: "text-green-400",
    },
    {
      label: "Average Dish Price",
      value: loading ? "..." : currency(stats.averagePrice),
      description: "Average price per item",
      icon: "↗",
      color: "text-blue-400",
    },
    {
      label: "Images Uploaded",
      value: loading ? "..." : `${stats.imageCount}/${stats.total}`,
      description: `${stats.withoutImage} items without images`,
      icon: "▧",
      color: "text-orange-400",
    },
  ];

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#11120f] text-[#eee9df]">
      {/* MOBILE HEADER */}
      <div className="sticky top-0 z-30 lg:hidden flex items-center justify-between gap-3 px-4 py-4 border-b border-[#c6aa79]/15 bg-[#191a16]/95 backdrop-blur-md">
        <div>
          <p className="text-[#c6aa79] tracking-[5px] text-sm font-semibold">
            SAVORA
          </p>
          <p className="text-xs text-gray-500 mt-1">Admin Panel</p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-expanded={sidebarOpen}
          aria-controls="savora-admin-sidebar"
          className="border border-[#c6aa79]/30 rounded-lg px-4 py-2.5 text-sm text-[#c6aa79]"
        >
          {sidebarOpen ? "Close ✕" : "☰ Menu"}
        </button>
      </div>

      <div className="flex min-h-screen w-full">
        <Sidebar
          navigation={navigation}
          activeTab={activeTab}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          pendingOrders={orderStats.pending}
          navigate={navigate}
          onViewWebsite={() => router.push("/")}
          onLogout={handleLogout}
        />

                    {/* MAIN CONTENT */}
        <div className="flex-1 min-w-0 w-full">
          <header className="hidden lg:flex justify-between items-center px-8 py-5 border-b border-white/10 bg-[#151612]">
            <div>
              <p className="text-xs text-gray-500">
                SAVORA / ADMINISTRATION
              </p>
              <h1 className="text-xl font-serif mt-1">
                {navigation.find((item) => item.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-400">Administrator</span>
              <div className="w-10 h-10 rounded-full bg-[#c6aa79] text-[#171713] flex items-center justify-center font-semibold">
                A
              </div>
            </div>
          </header>

          <div className="w-full min-w-0 p-4 sm:p-5 md:p-8 lg:p-10 max-w-[1500px] mx-auto">
            {/* NOTIFICATIONS */}
            {message && (
              <div className="mb-6 border border-green-500/30 bg-green-500/10 text-green-400 p-4 rounded-xl text-sm">
                ✓ {message}
              </div>
            )}
            {error && (
              <div className="mb-6 border border-red-500/30 bg-red-500/10 text-red-400 p-4 rounded-xl text-sm">
                {error}
              </div>
            )}

            {activeTab === "overview" && (
              <Overview
                statCards={statCards}
                cardClass={cardClass}
                orderStats={orderStats}
                stats={stats}
                activities={activities}
                ordersLoading={ordersLoading}
                refreshing={refreshing}
                ordersRefreshing={ordersRefreshing}
                currency={currency}
                fetchMenu={fetchMenu}
                fetchOrders={fetchOrders}
                navigate={navigate}
                setFilter={setFilter}
                setCategoryFilter={setCategoryFilter}
                setSearchTerm={setSearchTerm}
                resetForm={resetForm}
              />
            )}

                        {activeTab === "menu" && (
              <MenuManagement
                cardClass={cardClass}
                inputClass={inputClass}
                items={items}
                editingId={editingId}
                name={name}
                setName={setName}
                category={category}
                setCategory={setCategory}
                categories={categories}
                price={price}
                setPrice={setPrice}
                description={description}
                setDescription={setDescription}
                autoImageLoading={autoImageLoading}
                imageResults={imageResults}
                selectedImageName={selectedImageName}
                imageUrl={imageUrl}
                manualImage={manualImage}
                setManualImage={setManualImage}
                setImageUrl={setImageUrl}
                setPreviewUrl={setPreviewUrl}
                setSelectedImageName={setSelectedImageName}
                setMessage={setMessage}
                setError={setError}
                previewUrl={previewUrl}
                uploading={uploading}
                handleImageChange={handleImageChange}
                submitting={submitting}
                handleSubmit={handleSubmit}
                resetForm={resetForm}
                filteredItems={filteredItems}
                fetchMenu={fetchMenu}
                refreshing={refreshing}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                filter={filter}
                setFilter={setFilter}
                sortBy={sortBy}
                setSortBy={setSortBy}
                loading={loading}
                currency={currency}
                handleAvailabilityToggle={handleAvailabilityToggle}
                updatingAvailabilityId={updatingAvailabilityId}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                deletingId={deletingId}
                setImageResults={setImageResults}
              />
            )}

                        {activeTab === "analytics" && (
              <Analytics
                cardClass={cardClass}
                analyticsPeriod={analyticsPeriod}
                setAnalyticsPeriod={setAnalyticsPeriod}
                fetchOrders={fetchOrders}
                ordersRefreshing={ordersRefreshing}
                ordersLoading={ordersLoading}
                analytics={analytics}
                currency={currency}
                orders={orders}
              />
            )}

                        {activeTab === "orders" && (
              <OrdersManagement
                cardClass={cardClass}
                inputClass={inputClass}
                orderStats={orderStats}
                currency={currency}
                ordersSearch={ordersSearch}
                setOrdersSearch={setOrdersSearch}
                ordersStatusFilter={ordersStatusFilter}
                setOrdersStatusFilter={setOrdersStatusFilter}
                ORDER_STATUSES={ORDER_STATUSES}
                filteredOrders={filteredOrders}
                orders={orders}
                ordersLoading={ordersLoading}
                ordersRefreshing={ordersRefreshing}
                fetchOrders={fetchOrders}
                statusStyle={statusStyle}
                formatDate={formatDate}
                setSelectedOrder={setSelectedOrder}
                updatingOrderId={updatingOrderId}
                handleOrderStatusChange={handleOrderStatusChange}
              />
            )}

                        {activeTab === "security" && (
              <Security
                inputClass={inputClass}
                currentPassword={currentPassword}
                setCurrentPassword={setCurrentPassword}
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                changingPassword={changingPassword}
                showCurrentPassword={showCurrentPassword}
                setShowCurrentPassword={setShowCurrentPassword}
                showNewPassword={showNewPassword}
                setShowNewPassword={setShowNewPassword}
                showConfirmPassword={showConfirmPassword}
                setShowConfirmPassword={setShowConfirmPassword}
                handleChangePassword={handleChangePassword}
              />
            )}

                       {activeTab === "settings" && (
  <Settings
    cardClass={cardClass}
    onVisitWebsite={() => router.push("/")}
  />
)}

{activeTab === "staff" && <StaffManagement />}

                        {/* FOOTER */}
            <footer className="mt-12 pt-6 border-t border-white/10 flex flex-wrap justify-between gap-3">
              <p className="text-xs text-gray-600">
                © 2026 SAVORA Restaurant Management
              </p>
              <p className="text-xs text-gray-600">Crafted with care.</p>
            </footer>
          </div>
        </div>
      </div>

      <OrderDetailsModal
        selectedOrder={selectedOrder}
        setSelectedOrder={setSelectedOrder}
        formatDate={formatDate}
        statusStyle={(status) => statusStyle(status as OrderStatus)}
        currency={currency}
        printInvoice={printInvoice}
      />
    </main>
  );
}
