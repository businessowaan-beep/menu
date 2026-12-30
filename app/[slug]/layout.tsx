import type { Metadata } from "next";
import {getDb} from "@/lib/db";
import { notFound } from "next/navigation";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await getActiveTenant(slug);
  if (!tenant) return { title: "المتجر غير متاح" };
  const storeName = String(tenant.nameAr || tenant.name || tenant.nameEn || slug).trim();
  return {
    title: `${storeName} | المنيو الإلكتروني`,
    description: `المنيو الإلكتروني والطلبات الخاصة بمتجر ${storeName}`,
    applicationName: storeName,
    openGraph: { title: `${storeName} | المنيو الإلكتروني`, description: `تصفح منيو ${storeName} واطلب بسهولة`, type: "website" },
  };
}

export default async function StoreSlugLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tenant = await getActiveTenant(slug);
  if (!tenant && !(await (await getDb()).collection("tenants").findOne({aliases:slug}))) notFound();
  return children;
}
