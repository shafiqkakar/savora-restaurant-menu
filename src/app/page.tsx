
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

interface MenuItem {
  id: number;
  name: string;
  price: string | number;
  description: string;
  image_url?: string | null;
  category?: string | null;
  is_available?: boolean;
}

interface CartItem {
  menu_item_id: number;
  name: string;
  price: number;
  quantity: number;
  image_url?: string | null;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  menuItems?: MenuItem[];
}

interface OrderResponse {
  success: boolean;
  message?: string;
  orderId?: number;
  totalAmount?: number | string;
}

const photos = {
  hero: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=85",
  story: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85",
  flavors: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
  dining: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85",
  moments: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=85",
  gallery1: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
  gallery2: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=85",
  gallery3: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=900&q=85",
  gallery4: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85",
};

const categoryImages: Record<string, string> = {
  burgers: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
  pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85",
  pasta: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=85",
  desserts: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85",
  drinks: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85",
  sandwiches: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85",
  bbq: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
  salads: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85",
  breakfast: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=85",
};

function getDishImage(item: {
  image_url?: string | null;
  category?: string | null;
}) {
  if (item.image_url?.trim()) {
    return item.image_url;
  }

  const category = item.category?.trim().toLowerCase() || "";
  return categoryImages[category] || photos.gallery3;
}

const highlights = [
  {
    number: "01",
    title: "Thoughtful Flavors",
    description:
      "A menu experience focused on enjoyable flavors and careful presentation.",
    image: photos.flavors,
  },
  {
    number: "02",
    title: "Elegant Dining",
    description:
      "A refined atmosphere designed around the pleasure of dining.",
    image: photos.dining,
  },
  {
    number: "03",
    title: "Memorable Moments",
    description:
      "A place to enjoy good food and make every meal feel special.",
    image: photos.moments,
  },
];

const gallery = [
  { image: photos.gallery1, title: "Fresh Flavors" },
  { image: photos.gallery2, title: "Beautifully Served" },
  { image: photos.gallery3, title: "Made with Care" },
  { image: photos.gallery4, title: "Dining Moments" },
];

export default function Home() {
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  // Waiter can browse the menu but cannot use cart or checkout.
  const isWaiter = session?.user?.role === "waiter";

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");

  // Load menu items
  useEffect(() => {
    let cancelled = false;

    async function fetchMenu() {
      try {
        setLoading(true);

        const response = await fetch("/api/menu", {
          cache: "no-store",
        });

        const data = (await response.json()) as ApiResponse;

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load menu");
        }

        if (!cancelled) {
          setMenuItems(data.menuItems || []);
          setError("");
        }
      } catch (err) {
        console.error("Fetch menu error:", err);

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load menu items."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMenu();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load saved cart
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("savora_cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          setCart(parsedCart);
        }
      }
    } catch (error) {
      console.error("Cart loading error:", error);
    }
  }, []);

  // Save cart
  useEffect(() => {
    try {
      localStorage.setItem("savora_cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Cart saving error:", error);
    }
  }, [cart]);

  // Only available dishes
  const availableMenuItems = useMemo(() => {
    return menuItems.filter((item) => item.is_available !== false);
  }, [menuItems]);

  // Categories of available dishes
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        availableMenuItems.map(
          (item) => item.category?.trim() || "Uncategorized"
        )
      )
    );

    return [
      "All",
      ...uniqueCategories.sort((a, b) => a.localeCompare(b)),
    ];
  }, [availableMenuItems]);

  // Filter available menu items
  const filteredMenuItems = useMemo(() => {
    if (selectedCategory === "All") {
      return availableMenuItems;
    }

    return availableMenuItems.filter(
      (item) =>
        (item.category?.trim() || "Uncategorized") === selectedCategory
    );
  }, [availableMenuItems, selectedCategory]);

  // Find unavailable or deleted dishes in saved cart
  const unavailableCartItems = useMemo(() => {
    if (loading) return [];

    return cart.filter((cartItem) => {
      const currentItem = menuItems.find(
        (menuItem) => menuItem.id === cartItem.menu_item_id
      );

      return !currentItem || currentItem.is_available === false;
    });
  }, [cart, menuItems, loading]);

  const hasUnavailableCartItems = unavailableCartItems.length > 0;

  // Cart count
  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  // Cart total
  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    [cart]
  );

  // Scroll to cart
  function scrollToCart() {
    if (isWaiter) return;

    document.getElementById("cart")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setMobileMenuOpen(false);
  }

  // Add available item to cart
  function addToCart(item: MenuItem) {
    if (isWaiter) return;

    if (item.is_available === false) {
      setOrderError("This dish is currently unavailable.");
      scrollToCart();
      return;
    }

    const price = Number(item.price);

    if (!Number.isFinite(price) || price <= 0) {
      setOrderError("This menu item's price is currently invalid.");
      scrollToCart();
      return;
    }

    setOrderError("");
    setOrderSuccess("");

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (cartItem) => cartItem.menu_item_id === item.id
      );

      if (existingItem) {
        return currentCart.map((cartItem) =>
          cartItem.menu_item_id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [
        ...currentCart,
        {
          menu_item_id: item.id,
          name: item.name,
          price,
          quantity: 1,
          image_url: item.image_url,
        },
      ];
    });

    scrollToCart();
  }

  // Increase quantity
  function increaseQuantity(id: number) {
    if (isWaiter) return;

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.menu_item_id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }

  // Decrease quantity
  function decreaseQuantity(id: number) {
    if (isWaiter) return;

    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.menu_item_id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Remove item
  function removeFromCart(id: number) {
    if (isWaiter) return;

    setCart((currentCart) =>
      currentCart.filter((item) => item.menu_item_id !== id)
    );
  }

  // Checkout
  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isWaiter) {
      setOrderError("Waiter accounts cannot place customer orders.");
      return;
    }

    if (sessionPending) {
      setOrderError("Please wait while we check your account.");
      return;
    }

    if (!session) {
      setOrderError(
        "Please login or create an account before placing an order."
      );
      return;
    }

    if (cart.length === 0) {
      setOrderError("Your cart is empty. Please add some dishes first.");
      return;
    }

    if (loading || hasUnavailableCartItems) {
      setOrderError(
        "Your cart contains unavailable dishes. Please remove them before checkout."
      );
      return;
    }

    setPlacingOrder(true);
    setOrderError("");
    setOrderSuccess("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          payment_method: paymentMethod,
          items: cart.map((item) => ({
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as OrderResponse;

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to place your order.");
      }

      const orderNumber = data.orderId ? `#${data.orderId}` : "";

      setOrderSuccess(
        `Your order ${orderNumber} has been placed successfully. Total: Rs. ${Number(
          data.totalAmount ?? cartTotal
        ).toFixed(2)}.`
      );

      setCart([]);
      setCustomerName("");
      setPhone("");
      setAddress("");
      setPaymentMethod("Cash on Delivery");
    } catch (err) {
      console.error("Checkout error:", err);

      setOrderError(
        err instanceof Error
          ? err.message
          : "Something went wrong while placing your order."
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#11110f] text-[#f5f0e6]">
      {/* Responsive Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#11110f]/95 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 md:px-12">
          <a
            href="#home"
            onClick={() => setMobileMenuOpen(false)}
            className="shrink-0 text-2xl font-bold tracking-[0.16em] sm:text-3xl"
          >
            SAVORA<span className="text-[#c9a66b]">.</span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-5 text-sm text-gray-300 lg:flex xl:gap-7">
            <a href="#home" className="transition hover:text-[#c9a66b]">
              Home
            </a>
            <a href="#about" className="transition hover:text-[#c9a66b]">
              Our Story
            </a>
            <a href="#highlights" className="transition hover:text-[#c9a66b]">
              Experience
            </a>
            <a href="#menu" className="transition hover:text-[#c9a66b]">
              Menu
            </a>

            {!isWaiter && (
              <a href="/my-orders" className="transition hover:text-[#c9a66b]">
                My Orders
              </a>
            )}

            {isWaiter ? (
              <a
                href="/waiter"
                className="border-b border-[#c9a66b]/60 pb-1 text-[#c9a66b] transition hover:text-white"
              >
                Waiter Dashboard
              </a>
            ) : (
              <a
                href="/login"
                className="border-b border-[#c9a66b]/60 pb-1 text-[#c9a66b] transition hover:text-white"
              >
                Admin
              </a>
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            {!isWaiter && (
              <>
                <button
                  type="button"
                  onClick={scrollToCart}
                  className="relative border border-[#c9a66b]/60 px-4 py-3 text-xs tracking-widest text-[#c9a66b] transition hover:bg-[#c9a66b] hover:text-black"
                >
                  CART ({cartCount})
                </button>

                <a
                  href="#menu"
                  className="border border-[#c9a66b] px-4 py-3 text-xs tracking-widest text-[#c9a66b] transition hover:bg-[#c9a66b] hover:text-black"
                >
                  EXPLORE MENU
                </a>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-3 lg:hidden">
            {!isWaiter && (
              <button
                type="button"
                onClick={scrollToCart}
                aria-label={`Open cart with ${cartCount} items`}
                className="relative border border-[#c9a66b]/60 px-3 py-2 text-xs font-semibold tracking-wider text-[#c9a66b] transition hover:bg-[#c9a66b] hover:text-black"
              >
                CART ({cartCount})
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center border border-white/15 text-xl text-[#c9a66b] transition hover:border-[#c9a66b]"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#151512] px-5 py-5 shadow-xl lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col">
              {[
                ["Home", "#home"],
                ["Our Story", "#about"],
                ["Experience", "#highlights"],
                ["Menu", "#menu"],
                ...(!isWaiter ? [["My Orders", "/my-orders"]] : []),
                [
                  isWaiter ? "Waiter Dashboard" : "Admin Login",
                  isWaiter ? "/waiter" : "/login",
                ],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`border-b border-white/5 py-4 text-sm transition hover:pl-2 hover:text-[#c9a66b] ${
                    label === "Admin Login" || label === "Waiter Dashboard"
                      ? "font-semibold text-[#c9a66b]"
                      : "text-gray-300"
                  }`}
                >
                  {label}
                </a>
              ))}

              {!isWaiter && (
                <button
                  type="button"
                  onClick={scrollToCart}
                  className="mt-5 bg-[#c9a66b] px-5 py-4 text-xs font-bold tracking-widest text-black transition hover:bg-[#dfbd85]"
                >
                  VIEW CART ({cartCount})
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative flex min-h-[620px] items-center overflow-hidden bg-cover bg-center sm:min-h-[680px] md:min-h-[780px]"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(12,12,10,0.96) 0%, rgba(12,12,10,0.78) 48%, rgba(12,12,10,0.30) 100%), url('${photos.hero}')`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#11110f] via-transparent to-black/20" />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 md:px-12 md:py-28">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
              <span className="h-px w-9 bg-[#c9a66b] sm:w-12" />
              <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c9a66b] sm:text-xs sm:tracking-[0.35em] md:text-sm">
                A TASTE OF ELEGANCE
              </p>
            </div>

            <h1 className="font-serif text-[42px] leading-[1.12] sm:text-6xl md:text-8xl">
              Fine Dining.
              <br />
              <span className="italic text-[#c9a66b]">
                Beautiful Moments.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-gray-300 sm:mt-8 sm:text-base sm:leading-8 md:text-lg">
              Discover delicious flavors, thoughtfully presented dishes and
              a dining experience made for unforgettable moments.
            </p>

            <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row sm:mt-10 sm:gap-4">
              <a
                href="#menu"
                className="inline-flex min-h-14 items-center justify-center gap-3 bg-[#c9a66b] px-5 py-4 text-center text-[10px] font-bold tracking-[0.14em] text-black transition duration-300 hover:bg-[#dfbd85] sm:px-8 sm:text-xs sm:tracking-[0.18em]"
              >
                DISCOVER OUR MENU
                <span className="text-lg">→</span>
              </a>

              <a
                href="#about"
                className="inline-flex min-h-14 items-center justify-center border border-white/40 px-5 py-4 text-center text-[10px] font-semibold tracking-[0.14em] text-white transition duration-300 hover:border-[#c9a66b] hover:bg-white/10 sm:px-8 sm:text-xs sm:tracking-[0.18em]"
              >
                OUR STORY
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-white/20 pt-6 sm:mt-16 sm:gap-x-10 sm:pt-7">
              <div>
                <p className="font-serif text-xl text-[#c9a66b] sm:text-2xl">
                  SAVORA
                </p>
                <p className="mt-1 text-[9px] tracking-[0.16em] text-gray-400 sm:text-[10px] sm:tracking-[0.2em]">
                  A DINING EXPERIENCE
                </p>
              </div>

              <div className="hidden h-10 w-px bg-white/20 min-[420px]:block" />

              <p className="max-w-xs text-[11px] leading-5 text-gray-400 sm:text-xs sm:leading-6">
                Thoughtful flavors. Beautiful presentation. Memorable moments.
              </p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-[10px] tracking-[0.3em] text-white/60 md:flex">
          <span className="h-px w-10 bg-[#c9a66b]" />
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24 md:px-12 md:py-32"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <p className="mb-5 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:mb-6 sm:text-xs sm:tracking-[0.3em]">
              THE ART OF DINING
            </p>

            <h2 className="font-serif text-4xl leading-tight sm:text-5xl md:text-6xl">
              More Than Food.
              <br />
              <span className="italic text-[#c9a66b]">An Experience.</span>
            </h2>

            <p className="mt-6 text-sm leading-7 text-gray-400 sm:mt-8 sm:text-base sm:leading-8">
              At Savora, every meal is an opportunity to enjoy beautiful
              flavors and thoughtful presentation. We believe great dining is
              about the little details that make a moment memorable.
            </p>

            <a
              href="#menu"
              className="mt-8 inline-flex items-center gap-4 border-b border-[#c9a66b]/50 pb-3 text-xs tracking-widest text-[#c9a66b] transition hover:border-[#c9a66b] sm:mt-9 sm:text-sm"
            >
              EXPLORE OUR MENU <span>→</span>
            </a>
          </div>

          <div className="relative mx-2 mt-2 sm:mx-4 md:mx-0">
            <div className="absolute -left-3 -top-3 h-full w-full border border-[#c9a66b]/60 sm:-left-4 sm:-top-4" />

            <img
              src={photos.story}
              alt="Restaurant dining experience"
              loading="lazy"
              className="relative h-[300px] w-full object-cover sm:h-[420px]"
            />

            <div className="absolute bottom-0 left-0 max-w-[90%] bg-[#c9a66b] px-5 py-4 text-black sm:px-7 sm:py-5">
              <p className="text-[10px] tracking-widest sm:text-xs">SAVORA</p>
              <p className="font-serif text-xl italic sm:text-2xl">
                Made to be enjoyed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section
        id="highlights"
        className="scroll-mt-20 bg-[#191916] px-5 py-16 sm:px-8 sm:py-24 md:px-12"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center sm:mb-16">
            <p className="mb-4 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:mb-5 sm:text-xs sm:tracking-[0.3em]">
              THE SAVORA EXPERIENCE
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl">
              The Details Matter
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:mt-5">
              Every detail comes together to create a memorable dining
              experience.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 sm:gap-8">
            {highlights.map((item) => (
              <article
                key={item.number}
                className="group overflow-hidden border border-white/10 bg-[#11110f]"
              >
                <div className="relative h-56 overflow-hidden sm:h-64">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20" />
                  <span className="absolute left-5 top-5 font-serif text-3xl text-[#c9a66b]">
                    {item.number}
                  </span>
                </div>

                <div className="p-6 sm:p-8">
                  <h3 className="font-serif text-2xl transition group-hover:text-[#c9a66b]">
                    {item.title}
                  </h3>

                  <div className="my-5 h-px w-12 bg-[#c9a66b]" />

                  <p className="text-sm leading-7 text-gray-400">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Public Menu */}
      <section
        id="menu"
        className="scroll-mt-20 bg-[#191916] px-5 py-16 sm:px-8 sm:py-24 md:px-12 md:py-32"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-5 sm:mb-14 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-4 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:mb-5 sm:text-xs sm:tracking-[0.3em]">
                DISCOVER OUR SELECTION
              </p>

              <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl">
                The Menu
              </h2>

              <p className="mt-4 text-sm text-gray-400 sm:mt-5 sm:text-base">
                Explore the dishes available at Savora.
              </p>
            </div>

            <span className="text-xs tracking-widest text-gray-400 sm:text-sm">
              {filteredMenuItems.length}{" "}
              {filteredMenuItems.length === 1 ? "DISH" : "DISHES"} SHOWING
            </span>
          </div>

          {error && (
            <p className="mb-8 text-center text-sm text-red-400">{error}</p>
          )}

          {loading ? (
            <p className="py-16 text-center text-gray-400">
              Preparing our menu...
            </p>
          ) : availableMenuItems.length === 0 ? (
            <div className="border border-white/10 px-5 py-16 text-center sm:py-20">
              <p className="font-serif text-2xl sm:text-3xl">
                Our menu awaits.
              </p>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                All our dishes are currently unavailable. Please check again later.
              </p>
            </div>
          ) : (
            <>
              {/* Category Filters */}
              <div className="-mx-5 mb-9 overflow-x-auto px-5 pb-3 sm:mx-0 sm:mb-12 sm:px-0">
                <div className="flex w-max gap-3">
                  {categories.map((category) => {
                    const isActive = selectedCategory === category;

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`min-h-11 shrink-0 border px-5 py-3 text-[10px] font-semibold tracking-widest transition duration-300 sm:px-6 sm:text-xs ${
                          isActive
                            ? "border-[#c9a66b] bg-[#c9a66b] text-black"
                            : "border-white/15 text-gray-300 hover:border-[#c9a66b] hover:text-[#c9a66b]"
                        }`}
                      >
                        {category === "All"
                          ? "ALL DISHES"
                          : category.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredMenuItems.length === 0 ? (
                <div className="border border-white/10 px-5 py-16 text-center sm:py-20">
                  <p className="font-serif text-2xl sm:text-3xl">
                    No dishes in this category.
                  </p>

                  <p className="mt-3 text-sm text-gray-400">
                    Select another category to explore our menu.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="mt-7 min-h-12 border border-[#c9a66b] px-6 py-3 text-xs tracking-widest text-[#c9a66b] transition hover:bg-[#c9a66b] hover:text-black"
                  >
                    VIEW ALL DISHES
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3">
                  {filteredMenuItems.map((item) => (
                    <article
                      key={item.id}
                      className="group overflow-hidden border border-white/10 bg-[#11110f] transition duration-300 hover:border-[#c9a66b]/70"
                    >
                      <div className="relative h-56 overflow-hidden bg-[#22221e] sm:h-64">
                        <img
                          src={getDishImage(item)}
                          alt={item.name}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.src = photos.gallery3;
                          }}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />

                        <span className="absolute bottom-3 left-3 bg-black/75 px-3 py-2 text-[10px] tracking-widest text-[#c9a66b] sm:bottom-4 sm:left-4 sm:px-4 sm:text-xs">
                          {item.category?.trim() || "Uncategorized"}
                        </span>
                      </div>

                      <div className="p-5 sm:p-7">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-serif text-xl transition group-hover:text-[#c9a66b] sm:text-2xl">
                            {item.name}
                          </h3>

                          <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-[#c9a66b] sm:text-base">
                            Rs. {Number(item.price).toFixed(2)}
                          </span>
                        </div>

                        <div className="my-5 h-px w-12 bg-[#c9a66b] transition-all duration-300 group-hover:w-20 sm:my-6" />

                        <p className="min-h-14 text-sm leading-7 text-gray-400">
                          {item.description ||
                            "A delicious selection from Savora."}
                        </p>

                        {/* Waiter cannot add dishes to cart */}
                        {!isWaiter && (
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="mt-6 min-h-12 w-full bg-[#c9a66b] px-5 py-4 text-[10px] font-bold tracking-widest text-black transition hover:bg-[#dfbd85] sm:mt-7 sm:text-xs"
                          >
                            ADD TO CART +
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Cart and Checkout: hidden from Waiter */}
      {!isWaiter && (
        <section
          id="cart"
          className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24 md:px-12 md:py-32"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-4 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:mb-5 sm:text-xs sm:tracking-[0.3em]">
                  YOUR SELECTION
                </p>

                <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl">
                  Your Cart
                </h2>

                <p className="mt-4 text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base">
                  Review your dishes and complete your order.
                </p>
              </div>

              <span className="text-xs tracking-widest text-[#c9a66b] sm:text-sm">
                {cartCount} {cartCount === 1 ? "ITEM" : "ITEMS"}
              </span>
            </div>

            {orderSuccess && (
              <div className="mb-6 border border-green-500/40 bg-green-500/10 p-4 text-green-300 sm:mb-8 sm:p-6">
                <p className="font-semibold">ORDER CONFIRMED</p>
                <p className="mt-2 text-sm leading-7">{orderSuccess}</p>
              </div>
            )}

            {orderError && (
              <div className="mb-6 border border-red-500/40 bg-red-500/10 p-4 text-sm leading-6 text-red-300 sm:mb-8 sm:p-5">
                {orderError}
              </div>
            )}

            {hasUnavailableCartItems && (
              <div className="mb-6 border border-yellow-500/40 bg-yellow-500/10 p-4 text-sm text-yellow-300 sm:mb-8 sm:p-5">
                <p className="font-semibold">SOME DISHES ARE UNAVAILABLE</p>
                <p className="mt-2 leading-6">
                  Some dishes in your cart are no longer available.
                  Remove them before confirming your order.
                </p>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="border border-white/10 bg-[#191916] px-5 py-16 text-center sm:px-6 sm:py-20">
                <p className="font-serif text-2xl sm:text-3xl">
                  Your cart is empty.
                </p>

                <p className="mt-4 text-sm leading-6 text-gray-400">
                  Explore our menu and add your favourite dishes.
                </p>

                <a
                  href="#menu"
                  className="mt-7 inline-flex min-h-12 items-center justify-center bg-[#c9a66b] px-7 py-4 text-center text-xs font-bold tracking-widest text-black transition hover:bg-[#dfbd85] sm:mt-8 sm:px-8"
                >
                  EXPLORE MENU
                </a>
              </div>
            ) : (
              <div className="grid items-start gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
                {/* Cart Items */}
                <div className="min-w-0 border border-white/10 bg-[#191916] p-4 sm:p-6 md:p-8">
                  <h3 className="mb-6 font-serif text-2xl sm:mb-7">
                    Selected Dishes
                  </h3>

                  <div className="space-y-6">
                    {cart.map((item) => {
                      const currentMenuItem = menuItems.find(
                        (menuItem) =>
                          menuItem.id === item.menu_item_id
                      );

                      const itemUnavailable =
                        !loading &&
                        (!currentMenuItem ||
                          currentMenuItem.is_available === false);

                      return (
                        <div
                          key={item.menu_item_id}
                          className="flex min-w-0 flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:gap-5"
                        >
                          <img
                            src={getDishImage(item)}
                            alt={item.name}
                            onError={(event) => {
                              event.currentTarget.src = photos.gallery3;
                            }}
                            className="h-44 w-full shrink-0 object-cover sm:h-24 sm:w-28"
                          />

                          <div className="min-w-0 flex-1">
                            <h4 className="break-words font-serif text-xl">
                              {item.name}
                            </h4>

                            {itemUnavailable && (
                              <p className="mt-2 text-xs font-semibold tracking-wider text-yellow-400">
                                CURRENTLY UNAVAILABLE
                              </p>
                            )}

                            <p className="mt-2 text-sm text-[#c9a66b]">
                              Rs. {item.price.toFixed(2)} each
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  decreaseQuantity(item.menu_item_id)
                                }
                                aria-label={`Decrease ${item.name} quantity`}
                                className="flex h-10 w-10 items-center justify-center border border-white/20 text-lg transition hover:border-[#c9a66b] hover:text-[#c9a66b]"
                              >
                                −
                              </button>

                              <span className="min-w-6 text-center text-sm">
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  increaseQuantity(item.menu_item_id)
                                }
                                aria-label={`Increase ${item.name} quantity`}
                                className="flex h-10 w-10 items-center justify-center border border-white/20 text-lg transition hover:border-[#c9a66b] hover:text-[#c9a66b]"
                              >
                                +
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  removeFromCart(item.menu_item_id)
                                }
                                className="ml-1 min-h-10 px-2 text-xs tracking-widest text-red-400 transition hover:text-red-300"
                              >
                                REMOVE
                              </button>
                            </div>
                          </div>

                          <div className="text-base font-semibold text-[#c9a66b] sm:shrink-0 sm:text-right">
                            Rs. {(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 sm:mt-8">
                    <span className="text-sm text-gray-400">
                      Order Total
                    </span>

                    <span className="text-xl font-semibold text-[#c9a66b] sm:text-2xl">
                      Rs. {cartTotal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCart([]);
                      setOrderError("");
                      setOrderSuccess("");
                    }}
                    className="mt-6 min-h-10 text-xs tracking-widest text-gray-400 transition hover:text-red-400"
                  >
                    CLEAR CART
                  </button>
                </div>

                {/* Checkout */}
                <div className="min-w-0 border border-white/10 bg-[#191916] p-4 sm:p-6 md:p-8">
                  <p className="mb-3 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:text-xs sm:tracking-[0.3em]">
                    ALMOST THERE
                  </p>

                  <h3 className="mb-7 font-serif text-3xl sm:mb-8">
                    Checkout
                  </h3>

                  {sessionPending ? (
                    <p className="mb-6 text-sm text-gray-400">
                      Checking your account...
                    </p>
                  ) : !session ? (
                    <div className="mb-6 border border-[#c9a66b]/40 bg-[#11110f] p-4 sm:p-5">
                      <p className="text-sm leading-6 text-gray-300">
                        Please login or create an account before placing
                        your order.
                      </p>

                      <div className="mt-4 flex flex-wrap gap-5 text-sm">
                        <a href="/login" className="text-[#c9a66b] underline">
                          Login
                        </a>

                        <a href="/register" className="text-[#c9a66b] underline">
                          Create Account
                        </a>
                      </div>
                    </div>
                  ) : (
                    <p className="mb-6 break-words text-sm text-green-400">
                      Logged in as {session.user.name}
                    </p>
                  )}

                  <form
                    onSubmit={handleCheckout}
                    className="space-y-5 sm:space-y-6"
                  >
                    <div>
                      <label
                        htmlFor="customerName"
                        className="mb-2 block text-xs tracking-widest text-gray-300"
                      >
                        CUSTOMER NAME
                      </label>

                      <input
                        id="customerName"
                        type="text"
                        required
                        maxLength={120}
                        autoComplete="name"
                        value={customerName}
                        onChange={(event) =>
                          setCustomerName(event.target.value)
                        }
                        placeholder="Enter your full name"
                        className="min-h-12 w-full min-w-0 border border-white/15 bg-[#11110f] px-4 py-3 text-base text-white outline-none transition placeholder:text-sm placeholder:text-gray-600 focus:border-[#c9a66b] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customerPhone"
                        className="mb-2 block text-xs tracking-widest text-gray-300"
                      >
                        PHONE NUMBER
                      </label>

                      <input
                        id="customerPhone"
                        type="tel"
                        required
                        maxLength={30}
                        autoComplete="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="Enter your phone number"
                        className="min-h-12 w-full min-w-0 border border-white/15 bg-[#11110f] px-4 py-3 text-base text-white outline-none transition placeholder:text-sm placeholder:text-gray-600 focus:border-[#c9a66b] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customerAddress"
                        className="mb-2 block text-xs tracking-widest text-gray-300"
                      >
                        DELIVERY ADDRESS
                      </label>

                      <textarea
                        id="customerAddress"
                        required
                        maxLength={1000}
                        rows={4}
                        autoComplete="street-address"
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                        placeholder="Enter your complete delivery address"
                        className="w-full min-w-0 resize-y border border-white/15 bg-[#11110f] px-4 py-3 text-base text-white outline-none transition placeholder:text-sm placeholder:text-gray-600 focus:border-[#c9a66b] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="paymentMethod"
                        className="mb-2 block text-xs tracking-widest text-gray-300"
                      >
                        PAYMENT METHOD
                      </label>

                      <select
                        id="paymentMethod"
                        value={paymentMethod}
                        onChange={(event) =>
                          setPaymentMethod(event.target.value)
                        }
                        className="min-h-12 w-full min-w-0 border border-white/15 bg-[#11110f] px-4 py-3 text-base text-white outline-none focus:border-[#c9a66b] sm:text-sm"
                      >
                        <option value="Cash on Delivery">
                          Cash on Delivery
                        </option>

                        <option value="Pay at Restaurant">
                          Pay at Restaurant
                        </option>
                      </select>
                    </div>

                    <div className="border-t border-white/10 pt-6">
                      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm text-gray-400">
                          Total to Pay
                        </span>

                        <span className="text-xl font-semibold text-[#c9a66b]">
                          Rs. {cartTotal.toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={
                          placingOrder ||
                          cart.length === 0 ||
                          sessionPending ||
                          loading ||
                          hasUnavailableCartItems
                        }
                        className="flex min-h-14 w-full items-center justify-center bg-[#c9a66b] px-4 py-4 text-center text-[10px] font-bold tracking-[0.15em] text-black transition hover:bg-[#dfbd85] disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs sm:tracking-[0.2em]"
                      >
                        {placingOrder
                          ? "PLACING YOUR ORDER..."
                          : hasUnavailableCartItems
                            ? "REMOVE UNAVAILABLE DISHES"
                            : "CONFIRM ORDER"}
                      </button>

                      <p className="mt-4 text-center text-xs leading-6 text-gray-500">
                        Please check your details before confirming
                        your order.
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Food Gallery */}
      <section
        id="gallery"
        className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24 md:px-12 md:py-32"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center sm:mb-14">
            <p className="mb-4 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:mb-5 sm:text-xs sm:tracking-[0.3em]">
              A VISUAL TASTE
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-6xl">
              Moments at Savora
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base">
              A glimpse of the flavors, presentation and atmosphere that
              make dining special.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {gallery.map((item, index) => (
              <div
                key={item.title}
                className="group relative isolate overflow-hidden bg-[#191916]"
              >
                <div className="h-64 overflow-hidden min-[480px]:h-56 sm:h-72 lg:h-80">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

                <div className="absolute bottom-0 left-0 w-full p-5 sm:p-6">
                  <span className="text-[10px] tracking-[0.2em] text-[#c9a66b]">
                    0{index + 1}
                  </span>

                  <p className="mt-2 font-serif text-xl sm:text-2xl">
                    {item.title}
                  </p>

                  <div className="mt-3 h-px w-10 bg-[#c9a66b] transition-all duration-300 group-hover:w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Section */}
      <section
        className="relative bg-cover bg-center px-5 py-20 text-center sm:px-8 sm:py-24 md:px-12 md:py-28"
        style={{
          backgroundImage: `linear-gradient(rgba(10,10,9,0.82), rgba(10,10,9,0.88)), url('${photos.dining}')`,
        }}
      >
        <div className="mx-auto max-w-3xl">
          <p className="mb-5 text-[10px] tracking-[0.25em] text-[#c9a66b] sm:mb-6 sm:text-xs sm:tracking-[0.35em]">
            YOUR TABLE OF FLAVORS
          </p>

          <h2 className="font-serif text-3xl leading-tight sm:text-4xl md:text-6xl">
            Make Every Meal
            <span className="mt-2 block italic text-[#c9a66b]">
              A Beautiful Moment.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:mt-7 sm:text-base sm:leading-8">
            Discover the Savora menu and explore the dishes waiting for you.
          </p>

          <a
            href="#menu"
            className="mt-7 inline-flex min-h-12 items-center justify-center bg-[#c9a66b] px-7 py-3 text-xs font-bold tracking-widest text-black transition hover:bg-[#dfbd85] sm:mt-9 sm:px-9 sm:py-4 sm:text-sm"
          >
            EXPLORE THE MENU
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-5 pb-6 pt-12 sm:px-8 sm:pb-8 sm:pt-16 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-10 pb-10 min-[480px]:grid-cols-2 md:grid-cols-3 md:gap-12 md:pb-14">
            {/* Brand */}
            <div className="min-[480px]:col-span-2 md:col-span-1">
              <a
                href="#home"
                className="inline-block text-3xl font-bold tracking-[0.2em] sm:text-4xl"
              >
                SAVORA<span className="text-[#c9a66b]">.</span>
              </a>

              <p className="mt-4 max-w-xs text-sm leading-7 text-gray-500 sm:mt-5">
                Fine dining, thoughtful flavors and beautiful moments.
              </p>
            </div>

            {/* Explore Links */}
            <div>
              <h3 className="mb-5 text-xs tracking-widest text-[#c9a66b] sm:mb-6">
                EXPLORE
              </h3>

              <div className="flex flex-col items-start gap-4 text-sm text-gray-400">
                <a href="#home" className="transition hover:text-[#c9a66b]">
                  Home
                </a>

                <a href="#about" className="transition hover:text-[#c9a66b]">
                  Our Story
                </a>

                <a href="#highlights" className="transition hover:text-[#c9a66b]">
                  Experience
                </a>

                <a href="#menu" className="transition hover:text-[#c9a66b]">
                  Our Menu
                </a>

                {!isWaiter && (
                  <>
                    <a href="#cart" className="transition hover:text-[#c9a66b]">
                      Your Cart
                    </a>

                    <a href="/my-orders" className="transition hover:text-[#c9a66b]">
                      My Orders
                    </a>

                    <a
                      href="/login"
                      className="font-semibold text-[#c9a66b] transition hover:text-white"
                    >
                      Admin Login →
                    </a>
                  </>
                )}

                {isWaiter && (
                  <a
                    href="/waiter"
                    className="font-semibold text-[#c9a66b] transition hover:text-white"
                  >
                    Waiter Dashboard →
                  </a>
                )}

                <a href="#gallery" className="transition hover:text-[#c9a66b]">
                  Gallery
                </a>
              </div>
            </div>

            {/* Philosophy */}
            <div>
              <h3 className="mb-5 text-xs tracking-widest text-[#c9a66b] sm:mb-6">
                OUR PHILOSOPHY
              </h3>

              <p className="max-w-sm text-sm leading-7 text-gray-400">
                Good food brings people together. Every detail matters,
                from the first impression to the last bite.
              </p>
            </div>
          </div>

          {/* Copyright */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-gray-500 sm:pt-7 md:flex-row md:items-center">
            <p>© 2026 SAVORA Restaurant. All rights reserved.</p>

            <a href="#home" className="transition hover:text-[#c9a66b]">
              BACK TO TOP ↑
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
