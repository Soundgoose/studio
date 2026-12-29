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
    icon: "/brand/logomark-dark.svg",
    apple: "/brand/logomark-dark.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem("sg-theme");
    var theme = (stored === "dark" || stored === "light")
      ? stored
      : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${fraunces.variable} ${plusJakartaSans.variable}`}>
        <div className="sg-studio-root">{children}</div>
      </body>
    </html>
  );
}
