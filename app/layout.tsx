import type { Metadata } from "next";
import "./globals.css";
import "./menustore-modern.css";
import "./menustore-transition.css";
import "./superadmin-premium.css";
import "./storefront.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#081827",
};

export const metadata: Metadata = {
  title: "SOWWAN SUPER ADMIN",
  description: "منصة SOWWAN MENU STORE لإدارة المتاجر والمنيو الإلكتروني",
  applicationName: "SOWWAN SUPER ADMIN",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
