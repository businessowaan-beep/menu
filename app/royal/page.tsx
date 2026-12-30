import { storeRatings } from "@/lib/storeRatings";
import {getActiveTenant} from "@/lib/tenant"
import {notFound} from "next/navigation"
import { enabled } from "@/lib/access";
import MenuClient from "../MenuClient";
import { getDb } from "@/lib/db";
import { getPlatformSettings } from "@/lib/tenant";

export const dynamic = "force-dynamic";

const defaultBanner =
  "https://res.cloudinary.com/dyhbzxjvi/image/upload/v1795618585/843878039_122195547656865123_4500486321270004780_n_oipvt1.jpg";
const defaultSocialLinks = {
  facebook: "https://web.facebook.com/RoyalMansaf.Jo",
  instagram: "",
  youtube: "",
  tiktok: "",
  snapchat: "",
};

export default async function Page() {
  const platform = await getPlatformSettings();
  if (platform?.maintenanceMode)
    return (
      <main
        dir="rtl"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#f7f5f0",
          fontFamily: "Arial,sans-serif",
          textAlign: "center",
        }}
      >
        <section
          style={{
            maxWidth: 520,
            background: "#fff",
            padding: 32,
            borderRadius: 20,
            boxShadow: "0 12px 40px #0000000d",
          }}
        >
          <h1 style={{ fontSize: 26, marginBottom: 12 }}>المتجر تحت الصيانة</h1>
          <p style={{ color: "#64748b", lineHeight: 1.9 }}>
            {platform.maintenanceMessage ||
              "نعمل على تحسين الخدمة. يرجى المحاولة مرة أخرى لاحقاً."}
          </p>
        </section>
      </main>
    );
  if(!await getActiveTenant("royal"))notFound();
  try {
    const db = await getDb();
    const [products, settings, categories] = await Promise.all([
      db
        .collection("products")
        .find({ tenantId: "royal", active: { $ne: false } })
        .project({
          groups: 1,
          ingredients: 1,
          allergens: 1,
          start: 1,
          end: 1,
          soldOut: 1,
          name: 1,
          description: 1,
          price: 1,
          category: 1,
          imageUrl: 1,
          imagePosition: 1,
          imageFit: 1,
          sortOrder: 1,
          updatedAt: 1,
          createdAt: 1,
        })
        .sort({ sortOrder: 1, createdAt: -1 })
        .toArray(),
      db.collection("settings").findOne({ tenantId: "royal" }),
      db
        .collection("categories")
        .find({ tenantId: "royal" })
        .sort({ sortOrder: 1, name: 1 })
        .toArray(),
    ]);
    const rows = products.map((p) => ({
      _id: String(p._id),
      groups: p.groups,
      ingredients: p.ingredients,
      allergens: p.allergens,
      start: p.start,
      end: p.end,
      soldOut: p.soldOut,
      name: String(p.name || ""),
      description: String(p.description || ""),
      price: Number(p.price || 0),
      category: String(p.category || "عام"),
      imageUrl: String(p.imageUrl || "").startsWith("data:")
        ? "/api/product-image/" +
          String(p._id) +
          "?tenant=royal&v=" +
          String(new Date(p.updatedAt || p.createdAt || 0).getTime())
        : String(p.imageUrl || ""),
      imagePosition: String(p.imagePosition || "50% 50%"),
      imageFit: String(p.imageFit || "cover"),
    }));
    const categoryNames = categories.length
      ? categories.filter(c=>c.active!==false).map((c) => String(c.name))
      : Array.from(new Set(rows.map((p) => p.category)));
    const socialLinks = {
      ...defaultSocialLinks,
      ...(settings?.socialLinks || {}),
    };
    return (
      <MenuClient
        initialData={{
          categoryImages:Object.fromEntries(categories.filter(c=>c.active!==false&&c.imageUrl).map(c=>[c.name,c.imageUrl])),promotions: await enabled("royal", "promotions"),
          ratings: await storeRatings(db, "royal"),
          storefrontStyle:
            settings?.storefrontLayoutVersion === 2
              ? settings?.storefrontStyle || "mobile"
              : "mobile",
          mapUrl: settings?.mapUrl || "",
          mapLabel: settings?.mapLabel || "موقع المتجر",
          showMap: settings?.showMap !== false,
          showIntro: settings?.showIntro !== false,
          introTitle: settings?.introTitle || "",
          introDescription: settings?.introDescription || "",
          bannerHeight: Number(settings?.bannerHeight || 230),
          productColumns: Number(settings?.productColumns || 2),
          stickyCategories: settings?.stickyCategories !== false,
          showBottomNav:
            settings?.storefrontLayoutVersion === 2
              ? settings?.showBottomNav !== false
              : true,
          products: rows.filter(p=>!categories.length||categoryNames.includes(p.category)),
          categories: categoryNames,
          whatsappPhone:
            settings?.whatsappPhone ||
            process.env.WHATSAPP_PHONE ||
            "962781776889",
          contactPhone: settings?.contactPhone || "0781475902",
          bannerSlides:settings?.bannerSlides||[],bannerDesktopUrl:settings?.bannerDesktopUrl||settings?.bannerUrl||defaultBanner,bannerDesktopSlides:settings?.bannerDesktopSlides?.length?settings.bannerDesktopSlides:(settings?.bannerSlides||[]),bannerMobileUrl:settings?.bannerMobileUrl||"",bannerMobileSlides:settings?.bannerMobileSlides||[],bannerIntervalSeconds:Math.max(2,Math.min(60,Math.round(Number(settings?.bannerIntervalSeconds)||5))),bannerUrl:settings?.bannerUrl || defaultBanner,
          bannerDesktopPosition: settings?.bannerDesktopPosition || "50% 45%",
          bannerMobilePosition: settings?.bannerMobilePosition || "62% 50%",
          restaurantName: settings?.restaurantName || "رويال",
          logoUrl: settings?.logoUrl || "",
          headerBackground: settings?.headerBackground || "#171613",
          headerText: settings?.headerText || "#ffffff",
          bottomNavBackground: settings?.bottomNavBackground || "#171613",
          primaryColor:
            settings?.primaryColor || settings?.themeColor || "#a67c45",
          accentColor: settings?.accentColor || "#e9bd58",
          pageBackground: settings?.pageBackground || "#f7f5f0",
          cardBackground: settings?.cardBackground || "#ffffff",
          textColor: settings?.textColor || "#29251d",
          buttonBackground: settings?.buttonBackground || "#171613",
          buttonText: settings?.buttonText || "#f3d48e",
          bannerTextColor: settings?.bannerTextColor || "#ffffff",
          bannerAccentColor: settings?.bannerAccentColor || "#f0c45f",
          bannerShadow: Number(settings?.bannerShadow ?? 55),
          categoryBackground: settings?.categoryBackground || "#ffffff",
          categoryText: settings?.categoryText || "#716b61",
          categoryActiveBackground:
            settings?.categoryActiveBackground || "#191814",
          categoryActiveText: settings?.categoryActiveText || "#f2d28b",
          categoryTagBackground: settings?.categoryTagBackground || "#171613",
          categoryTagText: settings?.categoryTagText || "#f5d78f",
          description: settings?.description || "",
          email: settings?.email || "",
          address: settings?.address || "",
          website: settings?.website || "",
          footerText: settings?.footerText || "",
          socialLinks,
          socialMessage:
            settings?.socialMessage ||
            "تابعونا على صفحاتنا لتصلكم أخبار وعروض رويال",
          deliveryEnabled: settings?.deliveryEnabled !== false,
          pickupEnabled: settings?.pickupEnabled !== false,
          dineInEnabled: settings?.dineInEnabled === true,
          orderingPaused: settings?.orderingPaused === true,
          cashEnabled: settings?.cashEnabled !== false,
          cliqEnabled: settings?.cliqEnabled === true,
          cliqName: settings?.cliqName || "",
          cliqAlias: settings?.cliqAlias || "",
          cliqBank: settings?.cliqBank || "",
          cliqInstructions: settings?.cliqInstructions || "",
          storeAddress: settings?.address || "",
        }}
      />
    );
  } catch {
    return (
      <MenuClient
        initialData={{
          storefrontStyle: "mobile",
          mapUrl: "",
          mapLabel: "موقع المتجر",
          showMap: false,
          showIntro: true,
          introTitle: "",
          introDescription: "",
          bannerHeight: 230,
          productColumns: 2,
          stickyCategories: true,
          showBottomNav: true,
          products: [],
          categories: [],
          whatsappPhone: process.env.WHATSAPP_PHONE || "962781776889",
          contactPhone: "0781475902",
          bannerUrl: defaultBanner,
          bannerIntervalSeconds: 5,
          bannerDesktopPosition: "50% 45%",
          bannerMobilePosition: "62% 50%",
          restaurantName: "رويال",
          logoUrl: "",
          headerBackground: "#171613",
          headerText: "#ffffff",
          bottomNavBackground: "#171613",
          primaryColor: "#a67c45",
          accentColor: "#e9bd58",
          pageBackground: "#f7f5f0",
          cardBackground: "#ffffff",
          textColor: "#29251d",
          buttonBackground: "#171613",
          buttonText: "#f3d48e",
          bannerTextColor: "#ffffff",
          bannerAccentColor: "#f0c45f",
          bannerShadow: 55,
          categoryBackground: "#ffffff",
          categoryText: "#716b61",
          categoryActiveBackground: "#191814",
          categoryActiveText: "#f2d28b",
          categoryTagBackground: "#171613",
          categoryTagText: "#f5d78f",
          description: "",
          email: "",
          address: "",
          website: "",
          footerText: "",
          socialLinks: defaultSocialLinks,
          socialMessage: "تابعونا على صفحاتنا لتصلكم أخبار وعروض رويال",
          deliveryEnabled: true,
          pickupEnabled: true,
          dineInEnabled: false,
          orderingPaused: false,
          cashEnabled: true,
          cliqEnabled: false,
          cliqName: "",
          cliqAlias: "",
          cliqBank: "",
          cliqInstructions: "",
          storeAddress: "",
        }}
      />
    );
  }
}
