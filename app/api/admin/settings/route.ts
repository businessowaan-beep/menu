import {loggedWrite} from "@/lib/activity"
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAdminTenantId } from "@/lib/auth";
export const runtime = "nodejs";
import { defaults } from "@/lib/defaults";
export async function GET() {
  const tenantId = await getAdminTenantId();
  if (!tenantId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const [s, t] = await Promise.all([
    db.collection("settings").findOne({ tenantId }),
    db.collection("tenants").findOne({ slug: tenantId }),
  ]);
  return NextResponse.json(
    {
      ...defaults(t?.name || "اسم المتجر"),
      ...(s || {}),
      ...(s?.storefrontLayoutVersion === 2
        ? {}
        : { storefrontStyle: "mobile", showBottomNav: true }),
      _id: undefined,
      tenantId: undefined,
      currency: "JOD",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function PATCH(req: NextRequest) {
  const tenantId = await getAdminTenantId();
  if (!tenantId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  const desktopSlidesInput = Array.isArray(b.bannerDesktopSlides) && b.bannerDesktopSlides.length
    ? b.bannerDesktopSlides
    : (b.bannerSlides ?? []);
  const mobileSlidesInput = b.bannerMobileSlides ?? [];
  if (!Array.isArray(desktopSlidesInput) || !Array.isArray(mobileSlidesInput))
    return NextResponse.json({ error: "قوائم صور البانر غير صالحة." }, { status: 400 });
  const desktopImages = [
    b.bannerDesktopUrl || b.bannerUrl || "",
    ...desktopSlidesInput,
  ].filter((x) => x !== "");
  const mobileImages = [
    b.bannerMobileUrl ?? "",
    ...mobileSlidesInput,
  ].filter((x) => x !== "");
  const allBannerImages = [...desktopImages, ...mobileImages];
  const [bannerDesktopUrl = "", ...bannerDesktopSlides] = desktopImages;
  const [bannerMobileUrl = "", ...bannerMobileSlides] = mobileImages;
  const validBannerImage = (x: unknown) =>
    typeof x === "string" &&
    x.length > 0 &&
    x.length <= 1500000 &&
    /^(https:\/\/[^\s]+|data:image\/(png|jpe?g|webp);base64,[a-z0-9+/=]+)$/i.test(x);
  if (
    allBannerImages.some((x) => !validBannerImage(x)) ||
    allBannerImages.join("").length > 6000000
  )
    return NextResponse.json(
      { error: "صور البانر كبيرة أو بصيغة غير مدعومة. استخدم روابط HTTPS أو صور WebP/JPG/PNG مضغوطة." },
      { status: 400 },
    );
  const bannerUrl = bannerDesktopUrl;
  const bannerSlides = bannerDesktopSlides;
  const social: any = {};
  for (const key of [
    "facebook",
    "instagram",
    "youtube",
    "tiktok",
    "snapchat",
  ]) {
    const v = String(b.socialLinks?.[key] || "").trim();
    if (v && !/^https:\/\//i.test(v))
      return NextResponse.json(
        { error: "روابط التواصل يجب أن تبدأ بـ HTTPS." },
        { status: 400 },
      );
    social[key] = v.slice(0, 500);
  }
  const mapUrl = String(b.mapUrl || "").trim();
  if (mapUrl) {
    try {
      const u = new URL(mapUrl);
      if (
        u.protocol !== "https:" ||
        ![
          "google.com",
          "www.google.com",
          "maps.google.com",
          "maps.app.goo.gl",
          "goo.gl",
          "www.google.com.jo",
          "maps.google.com.jo",
        ].includes(u.hostname)
      )
        throw Error();
    } catch {
      return NextResponse.json(
        { error: "أدخل رابط Google Maps آمن يبدأ بـ HTTPS." },
        { status: 400 },
      );
    }
  }
  const color = (v: any, d: string) =>
    /^#[0-9a-f]{6}$/i.test(String(v || "")) ? String(v) : d;
  const set = {
    storefrontLayoutVersion: 2,
    menuImageEnabled: b.menuImageEnabled !== false,
    menuButtonBackground: color(b.menuButtonBackground, color(b.buttonBackground, "#171613")),
    menuButtonText: color(b.menuButtonText, color(b.buttonText, "#ffffff")),
    storefrontStyle: b.storefrontStyle === "classic" ? "classic" : "mobile",
    mapUrl: mapUrl.slice(0, 1000),
    mapLabel: String(b.mapLabel || "موقع المتجر").slice(0, 80),
    showMap: b.showMap !== false,
    showIntro: b.showIntro !== false,
    showBannerTitle: b.showBannerTitle !== false, showBannerDescription: b.showBannerDescription !== false, showBannerButton: b.showBannerButton !== false, productLayout: ["grid","list","hybrid"].includes(b.productLayout) ? b.productLayout : "grid",
    introTitle: String(b.introTitle || "").slice(0, 80),
    introDescription: String(b.introDescription || "").slice(0, 160),
    bannerHeight: Math.max(120, Math.min(420, Number(b.bannerHeight) || 230)),
    bannerIntervalSeconds: Math.max(2, Math.min(60, Math.round(Number.isFinite(Number(b.bannerIntervalSeconds)) ? Number(b.bannerIntervalSeconds) : 5))),
    productColumns: Number(b.productColumns) === 1 ? 1 : 2,
    stickyCategories: b.stickyCategories !== false,
    showBottomNav: b.showBottomNav !== false,
    bottomNavBackground: color(b.bottomNavBackground, "#171613"),
    restaurantName: String(b.restaurantName || "اسم المتجر").slice(0, 100),
    logoUrl: String(b.logoUrl || "").slice(0, 1500000),
    description: String(b.description || "").slice(0, 1000),
    email: String(b.email || "").slice(0, 160),
    address: String(b.address || "").slice(0, 300),
    website: (() => {
      const raw = String(b.website || "").trim();
      if (!raw) return "";
      const normalized = /^https?:\/\//i.test(raw) ? raw : "https://" + raw;
      try {
        const parsed = new URL(normalized);
        return ["http:", "https:"].includes(parsed.protocol)
          ? normalized.slice(0, 500)
          : "";
      } catch {
        return "";
      }
    })(),
    themeColor: color(b.themeColor, "#a67c45"),
    headerBackground: color(b.headerBackground, "#171613"),
    headerText: color(b.headerText, "#ffffff"),
    primaryColor: color(b.primaryColor || b.themeColor, "#a67c45"),
    accentColor: color(b.accentColor, "#e9bd58"),
    pageBackground: color(b.pageBackground, "#f7f5f0"),
    cardBackground: color(b.cardBackground, "#ffffff"),
    textColor: color(b.textColor, "#29251d"),
    buttonBackground: color(b.buttonBackground, "#171613"),
    buttonText: color(b.buttonText, "#f3d48e"),
    bannerTextColor: color(b.bannerTextColor, "#ffffff"),
    bannerAccentColor: color(b.bannerAccentColor, "#f0c45f"),
    bannerShadow: Math.max(
      0,
      Math.min(
        90,
        Number.isFinite(Number(b.bannerShadow)) ? Number(b.bannerShadow) : 55,
      ),
    ),
    categoryBackground: color(b.categoryBackground, "#ffffff"),
    categoryText: color(b.categoryText, "#716b61"),
    categoryActiveBackground: color(b.categoryActiveBackground, "#191814"),
    categoryActiveText: color(b.categoryActiveText, "#f2d28b"),
    categoryTagBackground: color(b.categoryTagBackground, "#171613"),
    categoryTagText: color(b.categoryTagText, "#f5d78f"),
    footerText: String(b.footerText || "").slice(0, 300),
    whatsappPhone: String(b.whatsappPhone || "")
      .replace(/[^0-9]/g, "")
      .slice(0, 20),
    contactPhone: String(b.contactPhone || "").slice(0, 20),
    bannerUrl,
    bannerSlides,
    bannerDesktopUrl,
    bannerDesktopSlides,
    bannerMobileUrl,
    bannerMobileSlides,
    bannerDesktopPosition: String(b.bannerDesktopPosition || "50% 45%").slice(
      0,
      30,
    ),
    bannerMobilePosition: String(b.bannerMobilePosition || "62% 50%").slice(
      0,
      30,
    ),
    socialLinks: social,
    socialMessage: String(b.socialMessage || "").slice(0, 160),
    deliveryEnabled: b.deliveryEnabled !== false,
    pickupEnabled: b.pickupEnabled !== false,
    dineInEnabled: b.dineInEnabled === true,
    orderingPaused: b.orderingPaused === true,
    cashEnabled: b.cashEnabled !== false,
    cliqEnabled: b.cliqEnabled === true,
    cliqName: String(b.cliqName || "")
      .trim()
      .slice(0, 100),
    cliqAlias: String(b.cliqAlias || "")
      .trim()
      .slice(0, 100),
    cliqBank: String(b.cliqBank || "")
      .trim()
      .slice(0, 120),
    cliqInstructions: String(b.cliqInstructions || "")
      .trim()
      .slice(0, 500),
    updatedAt: new Date(),
  };
  if (!set.deliveryEnabled && !set.pickupEnabled && !set.dineInEnabled)
    return NextResponse.json(
      { error: "فعّل التوصيل أو الاستلام على الأقل." },
      { status: 400 },
    );
  if (!set.cashEnabled && !set.cliqEnabled)
    return NextResponse.json(
      { error: "فعّل طريقة دفع واحدة على الأقل." },
      { status: 400 },
    );
  if (set.cliqEnabled && !set.cliqAlias)
    return NextResponse.json(
      { error: "أدخل معرّف CliQ أو رقم الحساب قبل تفعيل الدفع عبر CliQ." },
      { status: 400 },
    );
  const db = await getDb();
  await loggedWrite(db,tenantId,"settings_update",{},session=>db
    .collection("settings")
    .updateOne(
      { tenantId },
      { $set: set, $setOnInsert: { _id: "settings:" + tenantId, tenantId } },
      { upsert: true, session },
    ));
  return NextResponse.json({ ok: true });
}
