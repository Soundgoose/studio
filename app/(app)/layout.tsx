import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "../globals.css";
import "../studio.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  style: ["normal", "italic"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Soundgoose Studio",
  description: "Internal workspace for Blogs, Newsletters, and Attio lists.",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: "/brand/logomark-light.svg",
    apple: "/brand/logomark-light.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${plusJakartaSans.variable}`}>
        <div className="sg-studio-root">{children}</div>
      </body>
    </html>
  );
}
