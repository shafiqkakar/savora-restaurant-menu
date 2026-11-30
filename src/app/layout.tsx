
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const headingFont = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const bodyFont = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://your-domain.vercel.app"),

  title: {
    default: "SAVORA | Fine Dining Experience",
    template: "%s | SAVORA",
  },

  description:
    "Discover SAVORA, your destination for delicious food, thoughtfully crafted flavors, and a memorable dining experience. Explore our menu and order your favorites.",

  applicationName: "SAVORA",

  keywords: [
    "SAVORA",
    "restaurant",
    "restaurant website",
    "food menu",
    "online food ordering",
    "restaurant management",
    "dining experience",
  ],

  authors: [{ name: "SAVORA" }],
  creator: "SAVORA",
  category: "food",

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "SAVORA",
    title: "SAVORA | Fine Dining Experience",
    description:
      "Explore the SAVORA menu and discover delicious food, thoughtful flavors, and a memorable dining experience.",
    images: [
      {
        url: "/og-image.png",
        width: 1648,
        height: 928,
        alt: "SAVORA Fine Dining Experience",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "SAVORA | Fine Dining Experience",
    description:
      "Discover delicious food and a memorable dining experience at SAVORA.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#151612",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${headingFont.variable} ${bodyFont.variable}`}>
        {children}
      </body>
    </html>
  );
}
