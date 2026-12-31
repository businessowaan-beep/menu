import { storeRatings } from "@/lib/storeRatings";
import { enabled } from "@/lib/access";
import { notFound, permanentRedirect } from "next/navigation";
import MenuClient from "../MenuClient";
import { getDb } from "@/lib/db";
import { getActiveTenant } from "@/lib/tenant";
export const dynamic = "force-dynamic";
const fallback = {
  headerBackground: "#ffffff",
  headerText: "#202938",
  bottomNavBackground: "#ffffff",
  primaryColor: "#2563eb",
  accentColor: "#f59e0b",
  pageBackground: "#f5f7fb",
  cardBackground: "#ffffff",
  textColor: "#202938",
  buttonBackground: "#2563eb",
  buttonText: "#ffffff",
};
export default async function StorePage({
  params,
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    tenant = await getActiveTenant(slug);
  if (!tenant) {
    const stores = (await getDb()).collection("tenants");
    if (!(await stores.findOne({ slug }))) {
      const old = await stores.findOne({ aliases: slug });
      if (old && /^[a-z0-9-]{1,48}$/.test(old.slug)) {
        const { table } = await searchParams;
        permanentRedirect(
          "/" + old.slug + (table ? "?table=" + encodeURIComponent(table) : ""),
        );
      }
    }
    notFound();
  }
  const db = await getDb(),
    [products, settings, categories] = await Promise.all([
      db
        .collection("products")
        .find({ tenantId: slug, active: { $ne: false } })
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
      db.collection("settings").findOne({ tenantId: slug }),
      db
        .collection("categories")
        .find({ tenantId: slug })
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
        "?tenant=" +
        slug +
        "&v=" +
        String(new Date(p.updatedAt || p.createdAt || 0).getTime())
      : String(p.imageUrl || ""),
    imagePosition: String(p.imagePosition || "50% 50%"),
    imageFit: String(p.imageFit || "cover"),
  }));
  const names = categories.length
      ? categories.filter(c=>c.active!==false).map((c) => String(c.name))
      : Array.from(new Set(rows.map((p) => p.category))),
    socialLinks = {
      facebook: "",
      instagram: "",
      youtube: "",
      tiktok: "",
      snapchat: "",
      ...(settings?.socialLinks || {}),
    };
  return (
    <MenuClient
      tenantSlug={slug}
      initialData={{
        categoryImages:Object.fromEntries(categories.filter(c=>c.active!==false&&c.imageUrl).map(c=>[c.name,c.imageUrl])),promotions: await enabled(slug, "promotions"),
          ratings: await storeRatings(db, slug),
        storefrontStyle:
          settings?.storefrontLayoutVersion === 2
            ? settings?.storefrontStyle || "mobile"
            : "mobile",
        mapUrl: settings?.mapUrl || "",
        mapLabel: settings?.mapLabel || "موقع المتجر",
        showMap: settings?.showMap !== false,
        showIntro: settings?.showIntro !== false,
        showBannerTitle: settings?.showBannerTitle !== false, showBannerDescription: settings?.showBannerDescription !== false, showBannerButton: settings?.showBannerButton !== false, productLayout: settings?.productLayout || "grid",
        introTitle: settings?.introTitle || "",
        introDescription: settings?.introDescription || "",
        menuImageVersion: settings?.menuImageVersion || "",
        menuImageEnabled: settings?.menuImageEnabled !== false,
        menuButtonBackground: settings?.menuButtonBackground || settings?.buttonBackground || fallback.buttonBackground,
        menuButtonText: settings?.menuButtonText || settings?.buttonText || fallback.buttonText,
        bannerHeight: Number(settings?.bannerHeight || 230),
        productColumns: Number(settings?.productColumns || 2),
        stickyCategories: settings?.stickyCategories !== false,
        showBottomNav:
          settings?.storefrontLayoutVersion === 2
            ? settings?.showBottomNav !== false
            : true,
        products: rows.filter(p=>!categories.length||names.includes(p.category)),
        categories: names,
        whatsappPhone: settings?.whatsappPhone || "",
        contactPhone: settings?.contactPhone || "",
        bannerSlides:settings?.bannerSlides||[],bannerDesktopUrl:settings?.bannerDesktopUrl||settings?.bannerUrl||"",bannerDesktopSlides:settings?.bannerDesktopSlides?.length?settings.bannerDesktopSlides:(settings?.bannerSlides||[]),bannerMobileUrl:settings?.bannerMobileUrl||"",bannerMobileSlides:settings?.bannerMobileSlides||[],bannerIntervalSeconds:Math.max(2,Math.min(60,Math.round(Number(settings?.bannerIntervalSeconds)||5))),bannerUrl:settings?.bannerUrl || "",
        bannerDesktopPosition: settings?.bannerDesktopPosition || "50% 45%",
        bannerMobilePosition: settings?.bannerMobilePosition || "62% 50%",
        restaurantName: settings?.restaurantName || tenant.name,
        logoUrl: settings?.logoUrl || "",
        headerBackground:
          settings?.headerBackground || fallback.headerBackground,
        headerText: settings?.headerText || fallback.headerText,
        bottomNavBackground:
          settings?.bottomNavBackground || fallback.bottomNavBackground,
        primaryColor:
          settings?.primaryColor ||
          settings?.themeColor ||
          fallback.primaryColor,
        accentColor: settings?.accentColor || fallback.accentColor,
        pageBackground: settings?.pageBackground || fallback.pageBackground,
        cardBackground: settings?.cardBackground || fallback.cardBackground,
        textColor: settings?.textColor || fallback.textColor,
        buttonBackground:
          settings?.buttonBackground || fallback.buttonBackground,
        buttonText: settings?.buttonText || fallback.buttonText,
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
        socialMessage: settings?.socialMessage || "",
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
}
