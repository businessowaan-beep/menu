import type { Metadata } from "next";
import "./globals.css";
import "./menustore-modern.css";
import "./menustore-transition.css";
import "./superadmin-premium.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#081827",
};

export const metadata: Metadata = {
  title: {
    default: "SOWWAN MENU STORE",
    template: "%s | SOWWAN MENU STORE",
  },
  description: "منصة SOWWAN MENU STORE لإدارة المتاجر والمنيو الإلكتروني",
  applicationName: "SOWWAN MENU STORE",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
