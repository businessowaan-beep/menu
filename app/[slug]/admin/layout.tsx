import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActiveTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await getActiveTenant(slug);
  if (!tenant) return { title: "لوحة المتجر غير متاحة" };
  const storeName = String(tenant.nameAr || tenant.name || tenant.nameEn || slug).trim();
  return {
    title: `${storeName} | لوحة التحكم`,
    description: `لوحة إدارة متجر ${storeName}`,
    applicationName: storeName,
  };
}

export default async function TenantAdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tenant = await getActiveTenant(slug);
  if (!tenant) notFound();
  return children;
}
