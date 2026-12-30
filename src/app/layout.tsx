import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { Splash } from "@/components/splash";
import { ToastProvider } from "@/components/toast";
import { BRAND } from "@/lib/brand";
import { BOOT_SCRIPT, TOOLBAR } from "@/lib/theme";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: BRAND.name,
  description: BRAND.tagline,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The boot script changes attributes on <html> before React starts.
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={TOOLBAR.dark} suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <div id="phone" className="phone">
          <ToastProvider>{children}</ToastProvider>
          <Splash />
        </div>
      </body>
    </html>
  );
}
