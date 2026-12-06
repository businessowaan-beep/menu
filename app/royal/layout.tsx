import type { Metadata } from "next";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const db = await getDb();
    const settings = await db.collection("settings").findOne({ tenantId: "royal" });
    const name = String(settings?.restaurantName || "رويال").trim();
    return {
      title: `${name} | المنيو الإلكتروني`,
      description: `المنيو الإلكتروني لمتجر ${name}`,
      applicationName: name,
      openGraph: { title: `${name} | المنيو الإلكتروني`, description: `تصفح منيو ${name} واطلب بسهولة`, type: "website" },
    };
  } catch {
    return { title: "رويال | المنيو الإلكتروني", description: "المنيو الإلكتروني لمطعم رويال" };
  }
}

export default function RoyalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
