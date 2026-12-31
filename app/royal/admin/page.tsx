"use client";
import { PrintCard } from "@/app/PrintCard";
import { BannerEditor } from "@/app/BannerEditor";
import { bakeryPalette } from "@/lib/palette";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Crown,
  LayoutDashboard,
  Utensils,
  ShoppingBag,
  Settings,
  QrCode,
  LogOut,
  Plus,
  Trash2,
  RefreshCw,
  Printer,
  Menu,
  X,
} from "lucide-react";
import "./preferences.css";
import { Operations, OperationSettings } from "@/app/Operations";
import { EditOptions } from "@/app/Options";
import type { Extras } from "@/lib/options";
type Product = Extras & {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  imageUrl?: string;
  imagePosition?: string;
  imageFit?: string;
  active: boolean;
};
type Order = {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total: number;
  status: string;
  createdAt: string;
  notes?: string;
  prepTimeMinutes?: number;
  rejectionReason?: string;
  driverName?: string;
  fulfillmentType?: string;
  deliveryAddress?: string;
  tableNumber?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  items?: {
    choices?: string[];
    note?: string;
    name: string;
    quantity: number;
    price: number;
  }[];
};
export default function Admin({
  tenantSlug = "royal",
  tenantName = "رويال",
}: { tenantSlug?: string; tenantName?: string } = {}) {
  const [logged, L] = useState(false),
    [checking, SCHECK] = useState(true),
    [username, U] = useState(""),
    [password, P] = useState(""),
    [tab, T] = useState("overview"),
    [products, SP] = useState<Product[]>([]),
    [orders, SO] = useState<Order[]>([]),
    [customers, SCU] = useState<any[]>([]),
    [settings, SS] = useState({
      storefrontStyle: "mobile",
      mapUrl: "",
      mapLabel: "موقع المتجر",
      showMap: true,
      showIntro: true,
      showBannerTitle: true, showBannerDescription: true, showBannerButton: true, productLayout: "grid",
      introTitle: "تصفح منتجاتنا",
      introDescription: "اختار المنتجات وأرسل طلبك بسهولة.",
      menuImageVersion: "",
      menuImageEnabled: true,
      menuButtonBackground: "#171613",
      menuButtonText: "#ffffff",
      bannerHeight: 230,
      productColumns: 2,
      stickyCategories: true,
      showBottomNav: true,
      bottomNavBackground: "#171613",
      restaurantName: tenantName,
      logoUrl: "",
      description: "",
      email: "",
      address: "",
      website: "",
      themeColor: "#a67c45",
      headerBackground: "#171613",
      headerText: "#ffffff",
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
      footerText: "",
      whatsappPhone: "",
      contactPhone: "",
      bannerUrl: "",
      bannerSlides: [] as string[],
      bannerDesktopUrl: "",
      bannerDesktopSlides: [] as string[],
      bannerMobileUrl: "",
      bannerMobileSlides: [] as string[],
      bannerIntervalSeconds: 5,
      bannerDesktopPosition: "50% 45%",
      bannerMobilePosition: "62% 50%",
      socialLinks: {
        facebook: "",
        instagram: "",
        youtube: "",
        tiktok: "",
        snapchat: "",
      },
      socialMessage: "",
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
    }),
    [extra, XO] = useState<Extras>({}),
    [form, F] = useState({
      name: "",
      category: "",
      description: "",
      price: "",
      imageUrl: "",
      imagePosition: "50% 50%",
      imageFit: "cover",
    }),
    [imageName, IN] = useState(""),
    [editId, EI] = useState(""),
    [err, E] = useState(""),
    [qr, Q] = useState(""),
    [qrSvg, QSVG] = useState(""),
    [categories, SC] = useState<
      { _id: string; name: string; active: boolean; sortOrder: number }[]
    >([]),
    [categoryName, CN] = useState(""),
    [reportFrom, RF] = useState(""),
    [reportTo, RT] = useState(""),
    [reportStatus, RS] = useState("all"),
    [reportData, RD] = useState<any>(null),
    [reportBusy, RB] = useState(false),
    [soundEnabled, SE] = useState(false),
    [repeat, setRepeat] = useState(false),
    [connection,setConnection]=useState(""),
    [unseen,setUnseen]=useState<string[]>([]),
    reminder=useRef(0),
    [events,setEvents]=useState<any[]>([]),
    audioRef = useRef<AudioContext | null>(null),
    [audioNotice, AN] = useState(""),
    [saving, setSaving] = useState(false),
    seenOrders = useRef(false),
    knownOrderIds = useRef<Set<string>>(new Set());
  function adminFetch(input: string, init: RequestInit = {}) {
    return fetch(input, {
      ...init,
      headers: {
        ...((init.headers || {}) as Record<string, string>),
        "x-tenant-slug": tenantSlug,
      },
    });
  }
  const [moreOpen, setMoreOpen] = useState(false),
    [productModal, setProductModal] = useState(false);
  const [preference,setPreference]=useState("identity")
  const operations=useStoreTools(tenantSlug,settings.restaurantName,logged);
  const {tools,saveTool,printOrder}=operations
  const sections=Object.entries({"identity":"بيانات المتجر","contact":"التواصل والموقع","appearance":"واجهة المتجر","colors":"الألوان","menuImage":"صورة القائمة","banner":"صور البانر","intro":"نص البانر","delivery":"استلام الطلبات","payment":"الدفع","alerts":"التنبيهات","promotions":"العروض والكوبونات","reviews":"التقييمات","printing":"الطباعة","kds":"شاشة المطبخ"}).filter(([id])=>!["promotions","reviews","printing","kds"].includes(id)||tools.features[id])
  useEffect(()=>{if(!logged)setPreference("identity")},[logged])
  async function load() {
    const [p, o, s, k, cu] = await Promise.all([
      adminFetch("/api/admin/products", { cache: "no-store" }),
      adminFetch("/api/admin/orders", { cache: "no-store" }),
      adminFetch("/api/admin/settings", { cache: "no-store" }),
      adminFetch("/api/admin/categories", { cache: "no-store" }),
      adminFetch("/api/admin/customers", { cache: "no-store" }),
    ]);
    if (p.ok) SP((await p.json()).products);
    if (o.ok) SO((await o.json()).orders);
    if (s.ok) SS(await s.json());
    if (k.ok) {
      const list = (await k.json()).categories || [];
      SC(list);
      F((prev) => ({
        ...prev,
        category: list.some((x: any) => x.name === prev.category)
          ? prev.category
          : list[0]?.name || "",
      }));
    }
    if (cu.ok) SCU((await cu.json()).customers || []);
  }
  useEffect(() => {
    fetch("/api/store/branding?slug=" + encodeURIComponent(tenantSlug), {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.logoUrl)
          SS((prev) => ({
            ...prev,
            logoUrl: d.logoUrl,
            restaurantName: d.restaurantName || prev.restaurantName,
          }));
      })
      .catch(() => {});
    const allowed = [
      "overview",
      "products",
      "categories",
      "orders",
      "customers",
      "reports",
      "settings",
      "qr",
    ];
    const syncFromUrl = () => {
      const requestedTab = new URLSearchParams(window.location.search).get(
        "tab",
      );
      T(allowed.includes(requestedTab || "") ? requestedTab! : "overview");
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    let alive = true;
    adminFetch("/api/admin/orders", { cache: "no-store" })
      .then((r) => {
        if (!alive) return;
        L(r.ok);
        SCHECK(false);
        if (r.ok) load();
      })
      .catch(() => {
        if (alive) SCHECK(false);
      });
    return () => {
      alive = false;
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [tenantSlug]);
  useEffect(() => {
    try {
      setRepeat(localStorage.getItem("repeat:"+tenantSlug)==="on");
      SE(localStorage.getItem("sound:" + tenantSlug) === "on");
    } catch {}
    const resume = () => {
      if (!audioRef.current && window.AudioContext)
        audioRef.current = new AudioContext();
      void audioRef.current?.resume();
    };
    window.addEventListener("pointerdown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      audioRef.current?.close();
      audioRef.current = null;
    };
  }, [tenantSlug]);
  async function ring() {
    try {
      const ctx = audioRef.current ?? (audioRef.current = new AudioContext());
      if (ctx.state !== "running") await ctx.resume();
      // Distinct, repeating order alert; bounded gain avoids clipping.
      const start = ctx.currentTime + 0.02;
      const master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
      for (let i = 0; i < 3; i++) {
        const at = start + i * 0.38;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(i % 2 === 0 ? 1040 : 1320, at);
        gain.gain.setValueAtTime(0.001, at);
        gain.gain.exponentialRampToValueAtTime(0.65, at + 0.025);
        gain.gain.setValueAtTime(0.65, at + 0.19);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.29);
        osc.connect(gain);
        gain.connect(master);
        osc.start(at);
        osc.stop(at + 0.31);
      }
      AN("");
    } catch {
      AN("اضغط لاختبار الصوت وتفعيله");
    }
  }
  useEffect(() => {
    if (!logged) {seenOrders.current=false;setUnseen([]);return}
    let active = true;
    let pending = false;
    const poll = () => {
      if (pending) return;
      pending = true;
      adminFetch("/api/admin/orders", { cache: "no-store" })
        .then(r=>{
          if(!active)return null
          if(r.status===401){L(false);E("انتهت الجلسة، سجّل الدخول مجدداً");return null}
          if(!r.ok)throw Error()
          return r.json()
        })
        .then((d) => {
          if (!active || !d) return;
          const list = (d.orders || []) as Order[];
          const ids = new Set(list.map((o) => o._id));
          setConnection("")
          const fresh=list.filter(o=>o.status==="new"&&!knownOrderIds.current.has(o._id)).map(o=>o._id)
          if(seenOrders.current){
            setUnseen(old=>[...old.filter(id=>list.some(o=>o._id===id&&o.status==="new")),...fresh])
            if(fresh.length&&soundEnabled){void ring();reminder.current=Date.now()}
          }
          knownOrderIds.current = ids;
          seenOrders.current = true;
          SO(list);
        })
        .catch(() => {if(active)setConnection("انقطع تحديث الطلبات، ستتم إعادة المحاولة تلقائياً")})
        .finally(() => {
          pending = false;
        });
    };
    poll();
    const timer = window.setInterval(poll, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [logged, soundEnabled, tenantSlug]);
  useEffect(()=>{
    if(!repeat||!soundEnabled||!logged||!unseen.length||connection)return
    const timer=setInterval(()=>{if(Date.now()-reminder.current>=30000){void ring();reminder.current=Date.now()}},3000)
    return ()=>clearInterval(timer)
  },[repeat,soundEnabled,logged,unseen.length,connection])
  function navigateTab(id: string) {
    setMoreOpen(false);
    T(id);
    const u = new URL(window.location.href);
    u.searchParams.set("tab", id);
    window.history.replaceState({}, "", u.toString());
  }
  async function login() {
    const r = await adminFetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, slug: tenantSlug }),
    });
    const d = await r.json();
    if (r.ok) {
      L(true);
      E("");
      load();
    } else E(d.error || "تعذر الدخول");
  }
  async function add() {
    const r = await adminFetch("/api/admin/products", {
      method: editId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        ...extra,
        price: Number(form.price),
        ...(editId ? { id: editId } : {}),
      }),
    });
    if (r.ok) {
      F({
        name: "",
        category: categories[0]?.name || "",
        description: "",
        price: "",
        imageUrl: "",
        imagePosition: "50% 50%",
        imageFit: "cover",
      });
      IN("");
      EI("");
      E("");
      setProductModal(false);
      await load();
    } else {
      const d = await r.json().catch(() => ({}));
      E(d.error || "تعذر حفظ الصنف");
    }
  }
  function edit(p: Product) {
    const { groups, ingredients, allergens, start, end, soldOut } = p;
    XO({ groups, ingredients, allergens, start, end, soldOut });
    EI(p._id);
    F({
      name: p.name,
      category: p.category,
      description: p.description || "",
      price: String(p.price),
      imageUrl: p.imageUrl || "",
      imagePosition: p.imagePosition || "50% 50%",
      imageFit: p.imageFit || "contain",
    });
    IN(p.imageUrl ? "الصورة الحالية" : "");
    navigateTab("products");
    setProductModal(true);
  }
  async function del(id: string) {
    if (!confirm("حذف هذا الصنف؟")) return;
    await adminFetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }
  async function status(id: string, nextStatus: string) {
    const payload: any = { id, status: nextStatus };
    if (nextStatus === "cancelled") {
      const reason = prompt("سبب رفض / إلغاء الطلب (اختياري):");
      if (reason === null) return;
      payload.rejectionReason = reason;
    } else if (nextStatus === "confirmed" || nextStatus === "preparing") {
      const current = orders.find((o) => o._id === id);
      const raw = prompt(
        "وقت التحضير المتوقع بالدقائق:",
        String(current?.prepTimeMinutes || 25),
      );
      if (raw === null) return;
      payload.prepTimeMinutes = Number(raw);
    }
    const r = await adminFetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      E(d.error || "تعذر تحديث الطلب");
      return;
    }
    await load();
  }
  async function deleteOrder(id: string) {
    if (
      !confirm("متأكد أنك تريد حذف هذا الطلب نهائياً؟ لا يمكن التراجع عن الحذف.")
    )
      return;
    const r = await adminFetch("/api/admin/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      E(d.error || "تعذر حذف الطلب");
      return;
    }
    E("");
    await load();
  }
  async function save() {
    if (saving) return;
    setSaving(true);
    E("");
    try {
      const r = await adminFetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        E(d.error || "تعذر حفظ الإعدادات. تحقق من البيانات وحاول مرة ثانية.");
        return;
      }
      try {
        const check = await adminFetch("/api/admin/settings", {
          cache: "no-store",
        });
        if (check.ok) SS(await check.json());
        else SS(settings);
      } catch {
        SS(settings);
      }
      E("تم حفظ الإعدادات بنجاح.");
    } catch (e) {
      E(e instanceof Error ? e.message : "حدث خطأ أثناء حفظ الإعدادات.");
    } finally {
      setSaving(false);
    }
  }
  function getStoreMenuUrl() {
    return "https://qmenu.com.de/" + tenantSlug;
  }
  async function makeQR() {
    const url = getStoreMenuUrl();
    const options = {
      width: 900,
      margin: 3,
      color: { dark: "#11100e", light: "#ffffff" },
    };
    Q(await QRCode.toDataURL(url, options));
    QSVG(
      await QRCode.toString(url, {
        type: "svg",
        width: 900,
        margin: 3,
        color: { dark: "#11100e", light: "#ffffff" },
      }),
    );
  }
  if (checking)
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <div className="admin-login-brand">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt={"شعار " + tenantName} />
            ) : (
              <div
                className="admin-brand-placeholder"
                aria-label={"شعار " + tenantName}
              >
                <Crown size={34} />
              </div>
            )}
          </div>
          <h1>جارٍ التحقق من الجلسة</h1>
          <p>لحظة واحدة، يتم فتح لوحة التحكم بأمان.</p>
        </section>
      </main>
    );
  if (!logged)
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <div className="admin-login-brand">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt={"شعار " + tenantName} />
            ) : (
              <div
                className="admin-brand-placeholder"
                aria-label={"شعار " + tenantName}
              >
                <Crown size={34} />
              </div>
            )}
          </div>
          <span className="admin-kicker">{tenantName}</span>
          <h1>مرحباً بك في {tenantName}</h1>
          <p>تسجيل دخول آمن لإدارة المتجر والمنيو والطلبات</p>
          <label className="admin-field-label">
            اسم المستخدم
            <input
              className="field admin-input"
              autoComplete="username"
              placeholder="أدخل اسم المستخدم"
              value={username}
              onChange={(e) => U(e.target.value)}
            />
          </label>
          <label className="admin-field-label">
            كلمة المرور
            <input
              className="field"
              type="password"
              autoComplete="current-password"
              placeholder="أدخل كلمة المرور"
              value={password}
              onChange={(e) => P(e.target.value)}
            />
          </label>
          <button
            className="primary admin-login-submit"
            style={{ width: "100%" }}
            onClick={login}
          >
            تسجيل الدخول
          </button>
          {err && <p className="admin-error">{err}</p>}
          <small className="admin-login-foot">
            لوحة خاصة بإدارة {tenantName}
          </small>
        </section>
      </main>
    );
  const today = orders.filter(
    (o) => new Date(o.createdAt).toDateString() === new Date().toDateString(),
  );
  return (
    <main
      className="admin-dashboard-page"
      style={
        {
          "--admin-primary":
            settings.primaryColor || settings.themeColor || "#a67c45",
          "--admin-accent": settings.accentColor || "#e9bd58",
          "--admin-header-bg": settings.headerBackground || "#171613",
          "--admin-header-text": settings.headerText || "#ffffff",
        } as React.CSSProperties
      }
    >
      <div className="shell admin-shell">
        <header className="admin-topbar">
          <div className="brand admin-brand">
            {settings.logoUrl && (
              <img
                className="admin-brand-logo"
                src={settings.logoUrl}
                alt={"شعار " + tenantName}
              />
            )}
            <div>
              <b>{tenantSlug === "royal" ? "إدارة رويال" : "إدارة المتجر"}</b>
              <small>مركز إدارة المطعم</small>
            </div>
          </div>
          <div className="admin-top-actions">
            <button
              className="cat admin-more-trigger"
              aria-label="المزيد من الأقسام"
              onClick={() => setMoreOpen(true)}
            >
              <Menu size={18} />
            </button>
            <button
              className="cat admin-small-action"
              onClick={async () => {
                await adminFetch("/api/admin/login", { method: "DELETE" });
                L(false);
              }}
            >
              <LogOut size={15} /> خروج
            </button>
          </div>
        </header>
        <nav className="admin-nav">
          {[
            ["overview", "نظرة عامة", LayoutDashboard],
            ["products", "الأصناف", Utensils],
            ["categories", "التصنيفات", Utensils],
            ["orders", "الطلبات", ShoppingBag],
            ["customers", "الزبائن", ShoppingBag],
            ["reports", "التقارير", LayoutDashboard],
            ["settings", "الإعدادات", Settings],
            ["qr", "رمز QR", QrCode],
          ].map(([id, label, Icon]: any) => (
            <button
              key={id}
              className={"cat " + (tab === id ? "on" : "")}
              onClick={() => navigateTab(id)}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
          <button className="cat" onClick={load}>
            <RefreshCw size={15} />
          </button>
        </nav>
        <nav className="admin-mobile-dock" aria-label="التنقل الرئيسي">
          {[
            ["overview", "الرئيسية", LayoutDashboard],
            ["products", "الأصناف", Utensils],
            ["categories", "التصنيفات", Utensils],
            ["orders", "الطلبات", ShoppingBag],
          ].map(([id, label, Icon]: any) => (
            <button
              key={id}
              className={tab === id ? "active" : ""}
              onClick={() => navigateTab(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
          <button onClick={() => setMoreOpen(true)}>
            <Menu size={19} />
            <span>المزيد</span>
          </button>
        </nav>
        {moreOpen && (
          <>
            <button
              className="admin-more-backdrop"
              aria-label="إغلاق القائمة"
              onClick={() => setMoreOpen(false)}
            />
            <aside className="admin-more-drawer">
              <div className="admin-more-head">
                <b>المزيد من الأقسام</b>
                <button
                  className="cat"
                  onClick={() => setMoreOpen(false)}
                  aria-label="إغلاق"
                >
                  <X size={18} />
                </button>
              </div>
              {[
                ["customers", "الزبائن", ShoppingBag],
                ["reports", "التقارير", LayoutDashboard],
                ["settings", "إعدادات المتجر", Settings],
                ["qr", "رمز QR", QrCode],
              ].map(([id, label, Icon]: any) => (
                <button
                  key={id}
                  className={tab === id ? "active" : ""}
                  onClick={() => navigateTab(id)}
                >
                  <Icon size={19} />
                  {label}
                </button>
              ))}
            </aside>
          </>
        )}
        {connection&&<p role="alert">{connection}</p>}
        {!!unseen.length&&<button className="primary" onClick={()=>{setUnseen([]);navigateTab("orders")}}>عرض الطلبات الجديدة ({unseen.length}) وإيقاف التذكير</button>}
        {tab === "overview" && (
          <>
            <div
              className="grid admin-stats"
              style={{
                padding: 0,
                gridTemplateColumns: "repeat(3,minmax(0,1fr))",
              }}
            >
              {[
                ["طلبات اليوم", today.length],
                ["الأصناف", products.length],
                ["إجمالي الطلبات", orders.length],
              ].map(([a, b]) => (
                <div className="card" key={String(a)}>
                  <span>{a}</span>
                  <h1>{b}</h1>
                </div>
              ))}
            </div>
            <section className="card admin-panel" style={{ marginTop: 16 }}>
              <h2 className="admin-section-title">آخر الطلبات</h2>
              <Orders
                slug={tenantSlug}
                rows={orders.slice(0, 10)}
                status={status}
                operations={operations}
              />
            </section>
          </>
        )}
        {tab === "products" && (
          <section className="card admin-products-panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>الأصناف</h2>
                <p className="admin-muted" style={{ margin: "6px 0 0" }}>
                  إدارة أصناف المنيو وإضافة منتجات جديدة.
                </p>
              </div>
              <button
                className="primary admin-action"
                onClick={() => {
                  EI("");
                  F({
                    name: "",
                    category: categories[0]?.name || "",
                    description: "",
                    price: "",
                    imageUrl: "",
                    imagePosition: "50% 50%",
                    imageFit: "cover",
                  });
                  IN("");
                  E("");
                  XO({});
                  setProductModal(true);
                }}
              >
                <Plus size={16} /> إضافة صنف جديد
              </button>
            </div>
            <h2 style={{ marginTop: 24 }}>قائمة الأصناف ({products.length})</h2>
            {products.length ? (
              products.map((p) => (
                <div className="admin-product-row" key={p._id}>
                  {p.imageUrl && (
                    <img
                      src={p.imageUrl}
                      alt=""
                      style={{
                        width: 58,
                        height: 58,
                        objectFit: "cover",
                        borderRadius: 10,
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b>{p.name}</b>
                    <div style={{ fontSize: 12, color: "#777" }}>
                      {p.category} · {p.price.toFixed(3)} د.أ ·{" "}
                      {p.active === false ? "مخفي" : "ظاهر"}
                    </div>
                  </div>
                  <button
                    className="cat"
                    onClick={async () => {
                      const r = await adminFetch("/api/admin/products", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: p._id,
                          soldOut: !p.soldOut,
                        }),
                      });
                      if (r.ok) await load();
                      else E("تعذر تغيير التوفر");
                    }}
                  >
                    {p.soldOut ? "إعادة التوفر" : "نفد المخزون"}
                  </button>
                  <button className="cat" onClick={() => edit(p)}>
                    تعديل
                  </button>
                  <button
                    className="cat"
                    onClick={async () => {
                      await adminFetch("/api/admin/products", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: p._id,
                          active: p.active === false,
                        }),
                      });
                      load();
                    }}
                  >
                    {p.active === false ? "إظهار" : "إخفاء"}
                  </button>
                  <button
                    onClick={() => del(p._id)}
                    style={{ border: 0, color: "#b33", background: "none" }}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
            ) : (
              <div style={{ padding: 28, textAlign: "center", color: "#777" }}>
                <Utensils size={28} />
                <p>ما أضفت أصناف لسه.</p>
                <button
                  className="primary admin-action"
                  onClick={() => {
                    XO({});
                    setProductModal(true);
                  }}
                >
                  <Plus size={16} /> أضف أول صنف
                </button>
              </div>
            )}
            {productModal && (
              <div
                role="presentation"
                onClick={() => setProductModal(false)}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 1200,
                  background: "rgba(12,15,22,.62)",
                  backdropFilter: "blur(5px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 16,
                }}
              >
                <section
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="product-modal-title"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: "min(100%,720px)",
                    maxHeight: "min(92vh,900px)",
                    overflowY: "auto",
                    background: "#fff",
                    color: "#242424",
                    borderRadius: 20,
                    padding: 22,
                    boxShadow: "0 24px 80px rgba(0,0,0,.28)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 18,
                    }}
                  >
                    <h2 id="product-modal-title" style={{ margin: 0 }}>
                      {editId ? "تعديل بيانات الصنف" : "إضافة صنف جديد"}
                    </h2>
                    <button
                      type="button"
                      className="cat"
                      aria-label="إغلاق"
                      onClick={() => setProductModal(false)}
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <div className="grid" style={{ padding: 0 }}>
                    <input
                      className="field"
                      placeholder="اسم الصنف"
                      value={form.name}
                      onChange={(e) => F({ ...form, name: e.target.value })}
                    />
                    <select
                      className="field"
                      value={form.category}
                      onChange={(e) => F({ ...form, category: e.target.value })}
                    >
                      <option value="" disabled>
                        {categories.length ? "اختر التصنيف" : "أضف تصنيفاً أولاً"}
                      </option>
                      {categories
                        .filter((x) => x.active !== false)
                        .map((x) => (
                          <option key={x._id} value={x.name}>
                            {x.name}
                          </option>
                        ))}
                    </select>
                    <input
                      className="field"
                      type="number"
                      placeholder="السعر بالدينار"
                      value={form.price}
                      onChange={(e) => F({ ...form, price: e.target.value })}
                    />
                  </div>
                  <input
                    className="field"
                    placeholder="وصف الصنف"
                    value={form.description}
                    onChange={(e) =>
                      F({ ...form, description: e.target.value })
                    }
                  />
                  <input
                    className="field"
                    type="url"
                    placeholder="https:// رابط صورة الصنف (يفضل رابط مباشر)"
                    value={
                      form.imageUrl.startsWith("data:") ? "" : form.imageUrl
                    }
                    onChange={(e) => {
                      F({ ...form, imageUrl: e.target.value });
                      IN(e.target.value ? "رابط صورة خارجي" : "");
                    }}
                  />
                  {imageName && (
                    <div className="admin-image-preview">
                      {form.imageUrl && (
                        <img
                          src={form.imageUrl}
                          alt="معاينة"
                          style={{
                            width: 150,
                            height: 150,
                            aspectRatio: "1 / 1",
                            objectFit: "cover",
                            objectPosition: form.imagePosition,
                            borderRadius: 12,
                            background: "#f4f0e8",
                          }}
                        />
                      )}
                      <span>{imageName}</span>
                    </div>
                  )}
                  <div className="image-adjust-panel">
                    <b>ضبط ظهور الصورة</b>
                    <label>
                      الموضع الأفقي{" "}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={
                          Number.isFinite(
                            Number(
                              form.imagePosition.split(" ")[0].replace("%", ""),
                            ),
                          )
                            ? Number(
                                form.imagePosition
                                  .split(" ")[0]
                                  .replace("%", ""),
                              )
                            : 50
                        }
                        onChange={(e) =>
                          F({
                            ...form,
                            imagePosition:
                              e.target.value +
                              "% " +
                              form.imagePosition.split(" ")[1],
                          })
                        }
                      />
                    </label>
                    <label>
                      الموضع العمودي{" "}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={
                          Number.isFinite(
                            Number(
                              form.imagePosition
                                .split(" ")[1]
                                ?.replace("%", ""),
                            ),
                          )
                            ? Number(
                                form.imagePosition
                                  .split(" ")[1]
                                  ?.replace("%", ""),
                              )
                            : 50
                        }
                        onChange={(e) =>
                          F({
                            ...form,
                            imagePosition:
                              form.imagePosition.split(" ")[0] +
                              " " +
                              e.target.value +
                              "%",
                          })
                        }
                      />
                    </label>
                    <div className="admin-image-fit-note">
                      معاينة مربعة · الصورة تملأ مساحة الصنف بالكامل، ويمكنك ضبط
                      موضع القص من المؤشرات أعلاه.
                    </div>
                  </div>
                  {err && <p className="admin-error">{err}</p>}
                  <div className="admin-form-actions">
                    <EditOptions value={extra} onChange={XO} />
                    <button
                      className="primary admin-action"
                      onClick={add}
                      disabled={
                        !form.name ||
                        !form.price ||
                        !form.category ||
                        !categories.some(
                          (x) => x.name === form.category && x.active !== false,
                        )
                      }
                    >
                      <Plus size={15} />{" "}
                      {editId ? "حفظ التعديلات" : "إضافة الصنف"}
                    </button>
                    <button
                      type="button"
                      className="cat"
                      onClick={() => {
                        setProductModal(false);
                        EI("");
                        F({
                          name: "",
                          category: categories[0]?.name || "",
                          description: "",
                          price: "",
                          imageUrl: "",
                          imagePosition: "50% 50%",
                          imageFit: "cover",
                        });
                        IN("");
                        E("");
                      }}
                    >
                      إلغاء
                    </button>
                  </div>
                </section>
              </div>
            )}
          </section>
        )}
        {tab === "categories" && (
          <section className="card">
            <h2>إدارة تصنيفات المنيو</h2>
            <p className="admin-muted">
              أنشئ أقساماً مثل المناسف، الوجبات، الصدور، المقبلات والمشروبات.
              تظهر التصنيفات النشطة مباشرة في منيو الزبائن.
            </p>
            <div className="category-create">
              <input
                className="field"
                placeholder="اسم التصنيف الجديد"
                value={categoryName}
                onChange={(e) => CN(e.target.value)}
              />
              <button
                className="primary"
                onClick={async () => {
                  const r = await adminFetch("/api/admin/categories", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: categoryName }),
                  });
                  const d = await r.json();
                  if (!r.ok) {
                    E(d.error || "تعذر إضافة التصنيف");
                    return;
                  }
                  CN("");
                  E("");
                  await load();
                }}
                disabled={!categoryName.trim()}
              >
                <Plus size={16} /> إضافة تصنيف
              </button>
            </div>
            {categories.map((cat, index) => (
              <div className="admin-category-row" key={cat._id}>
                <div>
                  <b>{cat.name}</b>
{(cat as any).imageUrl&&<img src={(cat as any).imageUrl} width="44" height="44" alt=""/>}
<label className="cat">صورة التصنيف<input hidden type="file" accept="image/*" onChange={async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;try{const img=await createImageBitmap(file);const canvas=document.createElement("canvas");canvas.width=canvas.height=240;const size=Math.min(img.width,img.height);canvas.getContext("2d")!.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,240,240);img.close();const r=await adminFetch("/api/admin/categories",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:cat._id,imageUrl:canvas.toDataURL("image/jpeg",.8)})});if(!r.ok)throw Error();await load()}catch{alert("تعذر حفظ الصورة")}}}/></label>
{(cat as any).imageUrl&&<button className="cat" onClick={async()=>{const r=await adminFetch("/api/admin/categories",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:cat._id,imageUrl:""})});if(r.ok)await load()}}>إزالة الصورة</button>}
                  <small>
                    {products.filter((p) => p.category === cat.name).length} صنف
                    مرتبط
                  </small>
                </div>
                <button
                  className="cat"
                  title="تحريك للأعلى"
                  disabled={index === 0}
                  onClick={async () => {
                    const other = categories[index - 1];
                    await Promise.all([
                      adminFetch("/api/admin/categories", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: cat._id,
                          sortOrder: index - 1,
                        }),
                      }),
                      adminFetch("/api/admin/categories", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: other._id,
                          sortOrder: index,
                        }),
                      }),
                    ]);
                    await load();
                  }}
                >
                  ↑
                </button>
                <button
                  className="cat"
                  title="تحريك للأسفل"
                  disabled={index === categories.length - 1}
                  onClick={async () => {
                    const other = categories[index + 1];
                    await Promise.all([
                      adminFetch("/api/admin/categories", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: cat._id,
                          sortOrder: index + 1,
                        }),
                      }),
                      adminFetch("/api/admin/categories", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: other._id,
                          sortOrder: index,
                        }),
                      }),
                    ]);
                    await load();
                  }}
                >
                  ↓
                </button>
                <button
                  className="cat"
                  onClick={async () => {
                    const name = prompt("اسم التصنيف الجديد", cat.name);
                    if (!name || name === cat.name) return;
                    const r = await adminFetch("/api/admin/categories", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: cat._id, name }),
                    });
                    const d = await r.json();
                    if (!r.ok) {
                      E(d.error || "تعذر التعديل");
                      return;
                    }
                    await load();
                  }}
                >
                  تعديل
                </button>
                <button
                  className="cat"
                  onClick={async () => {
                    await adminFetch("/api/admin/categories", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        id: cat._id,
                        active: cat.active === false,
                      }),
                    });
                    await load();
                  }}
                >
                  {cat.active === false ? "إظهار" : "إخفاء"}
                </button>
                <button
                  className="cat danger"
                  onClick={async () => {
                    if (!confirm("حذف التصنيف؟")) return;
                    const r = await adminFetch("/api/admin/categories", {
                      method: "DELETE",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: cat._id }),
                    });
                    const d = await r.json();
                    if (!r.ok) {
                      E(d.error || "تعذر الحذف");
                      return;
                    }
                    await load();
                  }}
                >
                  حذف
                </button>
              </div>
            ))}
            {err && <p className="admin-error">{err}</p>}
          </section>
        )}
        {tab === "customers" && (
          <section className="card">
            <h2>الزبائن وسجل الطلبات</h2>
            <p className="admin-muted">
              يتم تجميع الزبائن حسب رقم الهاتف، مع عرض عدد طلباتهم ومجموع
              مشترياتهم. الحظر يخص هذا المتجر فقط.
            </p>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>الزبون</th>
                    <th>الهاتف</th>
                    <th>عدد الطلبات</th>
                    <th>إجمالي المشتريات</th>
                    <th>آخر طلب</th>
                    <th>سجل الطلبات</th>
                    <th>الحالة</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c: any) => (
                    <tr key={c.phone}>
                      <td>{c.name || "—"}</td>
                      <td dir="ltr">{c.phone}</td>
                      <td>{c.orders}</td>
                      <td>{Number(c.total).toFixed(3)} د.أ</td>
                      <td>
                        {new Date(c.lastOrderAt).toLocaleDateString("ar-JO")}
                      </td>
                      <td>
                        {(c.orderHistory || []).slice(0, 5).map((o: any) => (
                          <div key={o.orderNumber}>
                            <small>
                              {o.orderNumber} · {o.status} ·{" "}
                              {Number(o.total).toFixed(3)} د.أ
                            </small>
                          </div>
                        ))}
                      </td>
                      <td>{c.blocked ? "محظور" : "نشط"}</td>
                      <td>
                        <button
                          className="cat"
                          onClick={async () => {
                            const reason = c.blocked
                              ? undefined
                              : prompt("سبب حظر الزبون (اختياري):");
                            if (reason === null) return;
                            const r = await adminFetch("/api/admin/customers", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                phone: c.phone,
                                blocked: !c.blocked,
                                reason,
                              }),
                            });
                            if (r.ok) await load();
                          }}
                        >
                          {c.blocked ? "إلغاء الحظر" : "حظر الزبون"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!customers.length && <p>لا يوجد سجل زبائن بعد.</p>}
            </div>
          </section>
        )}
        {tab === "orders" && (
          <section className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <h2>إدارة الطلبات</h2>
              <strong aria-live="polite">
                طلبات جديدة {orders.filter((o) => o.status === "new").length}{" "}
              </strong>
            </div>
            <p className="admin-muted">
              تحديث تلقائي كل 8 ثوانٍ. عند قبول الطلب أدخل وقت التحضير المتوقع،
              وعند إلغائه يمكنك كتابة السبب.
            </p>
            <Orders
              slug={tenantSlug}
              rows={orders}
              status={status}
              onDelete={deleteOrder}
              allowDelete
              operations={operations}
            />
          </section>
        )}
        {tab === "reports" && (
          <section className="card">
            <details onToggle={async e=>{
 if(!e.currentTarget.open)return
 try{const r=await adminFetch("/api/admin/tools?mode=activity")
 if(!r.ok)throw Error()
 setEvents((await r.json()).items)}catch{E("تعذر جلب السجل")}
}}>
 <summary>سجل النشاطات · آخر ١٠٠ عملية</summary>
 {events.map(x=><p key={x._id}>{new Date(x.createdAt).toLocaleString("ar-JO")} · {x.actor} · {({product_create:"إضافة صنف",product_update:"تعديل صنف",product_delete:"حذف صنف",category_update:"تعديل تصنيف",settings_update:"تعديل الإعدادات",order_status:"تحديث طلب",order_delete:"حذف طلب"} as Record<string,string>)[x.type]||x.type} {x.details?.orderNumber||x.details?.id} {x.details?.status} {x.details?.price!=null&&"السعر "+x.details.price}</p>)}
 </details>
 <h2>تقارير المبيعات والطلبات</h2>
            <div className="report-filters">
              <label>
                من تاريخ
                <input
                  className="field"
                  type="date"
                  value={reportFrom}
                  onChange={(e) => RF(e.target.value)}
                />
              </label>
              <label>
                إلى تاريخ
                <input
                  className="field"
                  type="date"
                  value={reportTo}
                  onChange={(e) => RT(e.target.value)}
                />
              </label>
              <label>
                حالة الطلب
                <select
                  className="field"
                  value={reportStatus}
                  onChange={(e) => RS(e.target.value)}
                >
                  <option value="all">كل الحالات</option>
                  <option value="new">جديد</option>
                  <option value="confirmed">مؤكد</option>
                  <option value="preparing">قيد التحضير</option>
                  <option value="ready">جاهز</option>
                  <option value="out_for_delivery">في الطريق</option>
                  <option value="completed">مكتمل</option>
                  <option value="cancelled">ملغي</option>
                </select>
              </label>
              <button
                className="primary"
                disabled={reportBusy}
                onClick={async () => {
                  RB(true);
                  try {
                    const q = new URLSearchParams();
                    if (reportFrom) q.set("from", reportFrom);
                    if (reportTo) q.set("to", reportTo);
                    q.set("status", reportStatus);
                    const r = await adminFetch(
                      "/api/admin/reports?" + q.toString(),
                      { cache: "no-store" },
                    );
                    if (!r.ok) throw Error("تعذر جلب التقرير");
                    RD({...await r.json(),query:q.toString()});
                  } catch (e) {
                    E(e instanceof Error ? e.message : "خطأ");
                  } finally {
                    RB(false);
                  }
                }}
              >
                {reportBusy ? "جارٍ التحميل" : "عرض التقرير"}
              </button>
            </div>
            {reportData && (
              <>
                <p>كل الطلبات {reportData.summary.allOrders} · المكتملة {reportData.summary.completed} · قيمة الأصناف {reportData.summary.gross.toFixed(3)} · الخصومات {reportData.summary.discounts.toFixed(3)}</p>
{reportData.summary.ratings>0&&<p>متوسط التقييم {reportData.summary.averageRating.toFixed(2)} من ٥ · عدد التقييمات {reportData.summary.ratings}</p>}
{reportData.pages>1&&<div>التفاصيل والطباعة والتصدير للصفحة {reportData.page} من {reportData.pages} · الإجماليات لكامل الفترة
{[-1,1].map(n=><button key={n} className="cat" disabled={reportBusy||reportData.page+n<1||reportData.page+n>reportData.pages} onClick={async()=>{
 RB(true)
 try{
 const r=await adminFetch("/api/admin/reports?"+reportData.query+"&page="+(reportData.page+n))
 if(!r.ok)throw Error()
 RD({...await r.json(),query:reportData.query})
 }catch{E("تعذر تحميل الصفحة")}finally{RB(false)}
}}>{n===1?"التالي":"السابق"}</button>)}</div>}
                {reportData.analytics?.map((a: any) => (
                  <details key={a.label}>
                    <summary>{a.label}</summary>
                    {a.rows.map(([v, n]: any) => (
                      <p key={v}>
                        {v} — {Number(n.toFixed(3))}
                      </p>
                    ))}
                  </details>
                ))}
                {reportData.orders?.some((o: any) => o.review) && (
                  <details>
                    <summary>تقييمات الطلبات</summary>
                    {reportData.orders
                      .filter((o: any) => o.review)
                      .map((o: any) => (
                        <p key={o._id}>
                          {o.orderNumber} · {o.review.score} ★{" "}
                          {o.review.comment}
                        </p>
                      ))}
                  </details>
                )}
                <div className="report-summary">
                  <div>
                    <small>الطلبات المؤكدة / قيد التحضير / المكتملة</small>
                    <b>{reportData.summary.acceptedOrders}</b>
                  </div>
                  <div>
                    <small>صافي المبيعات (باستثناء الملغي)</small>
                    <b>{Number(reportData.summary.revenue).toFixed(3)} د.أ</b>
                  </div>
                  <div>
                    <small>متوسط الطلب</small>
                    <b>{Number(reportData.summary.average).toFixed(3)} د.أ</b>
                  </div>
                  <div>
                    <small>طلبات جديدة بانتظار التأكيد</small>
                    <b>{reportData.summary.pending}</b>
                    <small>
                      الطلبات الملغاة: {reportData.summary.cancelled}
                    </small>
                  </div>
                </div>
                <div className="report-actions">
                  <button className="primary" onClick={() => window.print()}>
                    طباعة التقرير
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      const rows = reportData.orders;
                      const quote = String.fromCharCode(34);
                      const csv = [
                        [
                          "رقم الطلب",
                          "اسم العميل",
                          "الهاتف",
                          "التاريخ",
                          "الحالة",
                          "الإجمالي",
                          "الأصناف",
                        ],
                        ...rows.map((o: any) => [
                          o.orderNumber,
                          o.customerName,
                          o.customerPhone,
                          new Date(o.createdAt).toLocaleString("ar-JO"),
                          o.status,
                          o.total,
                          (o.items || [])
                            .map((i: any) => i.name + " x" + i.quantity)
                            .join(" | "),
                        ]),
                      ]
                        .map((row: any[]) =>
                          row
                            .map(
                              (v: any) =>
                                quote +
                                String(v ?? "").replace(/^([\s]*[=+@-])/, "'$1").replaceAll(
                                  quote,
                                  quote + quote,
                                ) +
                                quote,
                            )
                            .join(","),
                        )
                        .join(String.fromCharCode(10));
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(
                        new Blob([String.fromCharCode(65279) + csv], {
                          type: "text/csv;charset=utf-8",
                        }),
                      );
                      a.click();
                      URL.revokeObjectURL(a.href);
                    }}
                  >
                    تنزيل CSV
                  </button>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>رقم الطلب</th>
                        <th>العميل</th>
                        <th>التاريخ</th>
                        <th>الاستلام / الطاولة</th>
                        <th>الأصناف</th>
                        <th>الحالة</th>
                        <th>الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.orders.map((o: any) => (
                        <tr key={o._id}>
                          <td>{o.orderNumber}</td>
                          <td>
                            {o.customerName}
                            <br />
                            {o.customerPhone}
                          </td>
                          <td>
                            {new Date(o.createdAt).toLocaleString("ar-JO")}
                          </td>
                          <td>
                            {o.fulfillmentType === "dinein"
                              ? "داخل المطعم · طاولة " + (o.tableNumber || "—")
                              : o.fulfillmentType === "delivery"
                                ? "توصيل · " + (o.deliveryAddress || "—")
                                : "استلام من المتجر"}
                          </td>
                          <td>
                            {(o.items || [])
                              .map((i: any) => i.name + " × " + i.quantity)
                              .join("، ") || "—"}
                          </td>
                          <td>{o.status}</td>
                          <td>{Number(o.total).toFixed(3)} د.أ</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        )}
        {tab === "settings" && (
<section className="card store-preferences">
<h2>إعدادات المتجر</h2>
<div className="preference-switch" role="group" aria-label="أقسام الإعدادات">
{sections.map(([id,label])=><button type="button" key={id} aria-pressed={preference===id} onClick={()=>{setPreference(id);E("")}}>{label}</button>)}
</div>
<label className="preference-select">قسم الإعدادات
<select className="field" value={preference} onChange={e=>{setPreference(e.target.value);E("")}}>
{sections.map(([id,label])=><option key={id} value={id}>{label}</option>)}
</select></label>
{tools.failure&&<p role="alert">تعذّر تحميل إعدادات التشغيل. <button className="cat" onClick={()=>saveTool()}>إعادة المحاولة</button></p>}
<div className="preference-panel" hidden={preference!=="identity"}>
            <label className="admin-field-label">اسم المطعم</label>
            <input
              className="field"
              value={settings.restaurantName}
              onChange={(e) =>
                SS({ ...settings, restaurantName: e.target.value })
              }
            />
            <label className="admin-field-label">
              رابط شعار المتجر الذي يظهر في الهيدر والفوتر
            </label>
            <input
              className="field"
              type="url"
              placeholder="https:// رابط صورة الشعار"
              value={
                settings.logoUrl?.startsWith("data:") ? "" : settings.logoUrl
              }
              onChange={(e) => SS({ ...settings, logoUrl: e.target.value })}
            />
            {settings.logoUrl && (
              <div className="admin-image-preview">
                <img
                  src={settings.logoUrl}
                  alt="شعار المتجر"
                  style={{ width: 110, height: 90, objectFit: "contain" }}
                />
                <button
                  className="cat"
                  onClick={() => SS({ ...settings, logoUrl: "" })}
                >
                  إزالة الشعار
                </button>
              </div>
            )}
            <label className="admin-field-label">وصف المتجر</label>
            <textarea
              className="field"
              value={settings.description || ""}
              onChange={(e) => SS({ ...settings, description: e.target.value })}
            />
            <label className="admin-field-label">البريد الإلكتروني</label>
            <input
              className="field"
              type="email"
              value={settings.email || ""}
              onChange={(e) => SS({ ...settings, email: e.target.value })}
            />
            <label className="admin-field-label">العنوان / منطقة الخدمة</label>
            <input
              className="field"
              value={settings.address || ""}
              onChange={(e) => SS({ ...settings, address: e.target.value })}
            />
            <label className="admin-field-label">الموقع الإلكتروني</label>
            <input
              className="field"
              type="url"
              value={settings.website || ""}
              onChange={(e) => SS({ ...settings, website: e.target.value })}
            />
</div>
<div className="preference-panel" hidden={preference!=="contact"}>
            <label className="admin-field-label">
              رقم الاتصال الظاهر للزبائن
            </label>
            <input
              className="field"
              placeholder="0781776889"
              value={settings.contactPhone}
              onChange={(e) =>
                SS({ ...settings, contactPhone: e.target.value })
              }
            />
            <label className="admin-field-label">
              رقم واتساب بصيغة دولية (أرقام فقط)
            </label>
            <input
              className="field"
              placeholder="9627XXXXXXXX"
              value={settings.whatsappPhone}
              onChange={(e) =>
                SS({ ...settings, whatsappPhone: e.target.value })
              }
            /><div className="admin-social-settings">              <h3>موقع المتجر على الخريطة</h3>
              <label className="admin-field-label">
                رابط Google Maps — يظهر في أعلى المتجر وأسفل المنيو
                <input
                  className="field"
                  type="url"
                  value={settings.mapUrl || ""}
                  placeholder="https://maps.app.goo.gl/..."
                  onChange={(e) => SS({ ...settings, mapUrl: e.target.value })}
                />
              </label>
              <label className="admin-field-label">
                اسم الموقع أو الفرع
                <input
                  className="field"
                  value={settings.mapLabel || ""}
                  onChange={(e) =>
                    SS({ ...settings, mapLabel: e.target.value })
                  }
                />
              </label>
              <label className="admin-field-label">
                <input
                  type="checkbox"
                  checked={settings.showMap !== false}
                  onChange={(e) =>
                    SS({ ...settings, showMap: e.target.checked })
                  }
                />{" "}
                إظهار الموقع للزبائن
              </label></div>            <div className="admin-social-settings">
              <h3>روابط التواصل الاجتماعي</h3>
              <p className="admin-muted">
                أضف رابط المنصة، وستظهر أيقونتها تلقائياً أسفل المنيو للزبائن.
              </p>
              {[
                ["facebook", "Facebook"],
                ["instagram", "Instagram"],
                ["tiktok", "TikTok"],
                ["youtube", "YouTube"],
                ["snapchat", "Snapchat"],
              ].map(([key, label]) => (
                <label className="admin-field-label" key={key}>
                  {label}
                  <input
                    className="field"
                    type="url"
                    placeholder={"https:// رابط " + label}
                    value={(settings.socialLinks as any)?.[key] || ""}
                    onChange={(e) =>
                      SS({
                        ...settings,
                        socialLinks: {
                          ...(settings.socialLinks as any),
                          [key]: e.target.value,
                        },
                      })
                    }
                  />
                </label>
              ))}
              <label className="admin-field-label">
                الجملة التي تظهر بجانب أيقونات التواصل
                <input
                  className="field"
                  maxLength={160}
                  value={settings.socialMessage || ""}
                  onChange={(e) =>
                    SS({ ...settings, socialMessage: e.target.value })
                  }
                />
              </label></div>
</div>
<div className="preference-panel" hidden={preference!=="appearance"}>
            <div className="admin-social-settings">
              <h3>تصميم واجهة المتجر والموقع</h3>
              <label className="admin-field-label">
                نمط الواجهة
                <select
                  className="field"
                  value={settings.storefrontStyle || "mobile"}
                  onChange={(e) =>
                    SS({ ...settings, storefrontStyle: e.target.value })
                  }
                >
                  <option value="mobile">Mobile App — واجهة تطبيق</option>
                  <option value="classic">Classic — التصميم الحالي</option>
                </select>
              </label>              <label className="admin-field-label">
                عدد أعمدة المنتجات
                <select
                  className="field"
                  value={settings.productColumns || 2}
                  onChange={(e) =>
                    SS({ ...settings, productColumns: Number(e.target.value) })
                  }
                >
                  <option value={1}>عمود واحد</option>
                  <option value={2}>عمودان</option>
                </select>
              </label>
              <label className="admin-field-label">
                <input
                  type="checkbox"
                  checked={settings.stickyCategories !== false}
                  onChange={(e) =>
                    SS({ ...settings, stickyCategories: e.target.checked })
                  }
                />{" "}
                تثبيت التصنيفات في واجهة التطبيق
              </label>
              <label className="admin-field-label">
                <input
                  type="checkbox"
                  checked={settings.showBottomNav !== false}
                  onChange={(e) =>
                    SS({ ...settings, showBottomNav: e.target.checked })
                  }
                />{" "}
                إظهار شريط التنقل السفلي
              </label></div>            <label className="admin-field-label">النص الظاهر في الفوتر</label>
            <input
              className="field"
              value={settings.footerText || ""}
              onChange={(e) => SS({ ...settings, footerText: e.target.value })}
            />
</div>
<div className="preference-panel" hidden={preference!=="colors"}>
            <div className="admin-theme-editor">
              <h3>
                ألوان واجهة المتجر Signature — تطبق على الهيدر والبطاقات
                والتصنيفات والتنقل
              </h3>
              <p className="admin-muted">
                خصص ألوان الهيدر والخلفية والبطاقات والأزرار والنصوص. التغييرات
                تخص هذا المتجر فقط.
              </p>
              <button type="button" className="primary" onClick={()=>SS({...settings,...bakeryPalette})}>تطبيق ألوان الكريمي والعنابي</button><div className="admin-theme-grid">
                {[
                  ["headerBackground", "لون خلفية الهيدر", "#171613"],
                  ["headerText", "لون نص الهيدر", "#ffffff"],
                  ["bottomNavBackground", "لون خلفية الشريط السفلي", "#171613"],
                  ["primaryColor", "اللون الرئيسي", "#a67c45"],
                  ["accentColor", "لون التمييز", "#e9bd58"],
                  ["pageBackground", "خلفية صفحة المنيو", "#f7f5f0"],
                  ["cardBackground", "خلفية بطاقات المنتجات", "#ffffff"],
                  ["textColor", "لون النصوص", "#29251d"],
                  ["buttonBackground", "خلفية الأزرار", "#171613"],
                  ["buttonText", "لون نص الأزرار", "#f3d48e"],
                  ["categoryBackground", "خلفية أزرار التصنيفات", "#ffffff"],
                  ["categoryText", "لون نص التصنيفات", "#716b61"],
                  [
                    "categoryActiveBackground",
                    "خلفية التصنيف المحدد",
                    "#191814",
                  ],
                  ["categoryActiveText", "نص التصنيف المحدد", "#f2d28b"],
                  [
                    "categoryTagBackground",
                    "خلفية شارة التصنيف على الصورة",
                    "#171613",
                  ],
                  ["categoryTagText", "نص شارة التصنيف", "#f5d78f"],
                ].map(([key, title, fallback]) => (
                  <label className="admin-theme-color" key={key}>
                    <span>{title}</span>
                    <input
                      type="color"
                      value={(settings as any)[key] || fallback}
                      onChange={(e) =>
                        SS({
                          ...settings,
                          [key]: e.target.value,
                          ...(key === "primaryColor"
                            ? { themeColor: e.target.value }
                            : {}),
                        })
                      }
                    />
                    <code>{(settings as any)[key] || fallback}</code>
                  </label>
                ))}
              </div>
              <div
                className="admin-theme-preview"
                style={{
                  background: settings.pageBackground || "#f7f5f0",
                  color: settings.textColor || "#29251d",
                }}
              >
                <div
                  style={{
                    background: settings.headerBackground || "#171613",
                    color: settings.headerText || "#fff",
                    padding: 12,
                    borderRadius: 10,
                    fontWeight: 800,
                  }}
                >
                  معاينة الهيدر · {settings.restaurantName || "اسم المتجر"}
                </div>
                <div
                  style={{
                    background: settings.bottomNavBackground || "#171613",
                    color: "#fff",
                    padding: 10,
                    borderRadius: 10,
                    marginTop: 10,
                    textAlign: "center",
                    fontWeight: 800,
                  }}
                >
                  معاينة الشريط السفلي · الرئيسية · التصنيفات · السلة
                </div>
                <div
                  style={{
                    background: settings.cardBackground || "#fff",
                    padding: 14,
                    borderRadius: 10,
                    marginTop: 10,
                  }}
                >
                  معاينة بطاقة منتج{" "}
                  <span
                    style={{
                      color:
                        settings.primaryColor ||
                        settings.themeColor ||
                        "#a67c45",
                    }}
                  >
                    السعر واللون الرئيسي
                  </span>
                  <button
                    type="button"
                    style={{
                      display: "block",
                      marginTop: 10,
                      padding: "9px 14px",
                      border: 0,
                      borderRadius: 8,
                      background: settings.buttonBackground || "#171613",
                      color: settings.buttonText || "#f3d48e",
                    }}
                  >
                    زر تجريبي
                  </button>
                </div>
              </div>
            </div>
</div>
<div className="preference-panel" hidden={preference!=="menuImage"}>
  <div className="admin-social-settings">
    <h3>صورة القائمة في واجهة المتجر</h3>
    <p className="admin-muted">ارفع صورة القائمة من جهازك. تظهر كبسة القائمة بين البحث والأقسام، وتفتح الصورة كاملة. الحد الأقصى 3 ميجابايت.</p>
    <label className="admin-field-label">رفع أو استبدال صورة القائمة
      <input className="field" type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;if(file.size>3*1024*1024){E("حجم الصورة أكبر من 3 ميجابايت");return;}const fd=new FormData();fd.append("image",file);try{const r=await adminFetch("/api/store/menu-image",{method:"POST",body:fd});const d=await r.json();if(!r.ok){E(d.error||"تعذر رفع الصورة");return;}SS(prev=>({...prev,menuImageVersion:d.version}));E("تم رفع صورة القائمة. احفظ الإعدادات لتفعيل الألوان والظهور.");}catch{E("تعذر رفع الصورة");}}}/>
    </label>
    {settings.menuImageVersion && <img src={"/api/store/menu-image?slug="+encodeURIComponent(tenantSlug)+"&v="+encodeURIComponent(settings.menuImageVersion)} alt="معاينة صورة القائمة" style={{maxWidth:"100%",maxHeight:240,objectFit:"contain",borderRadius:12}}/>}
    <label className="admin-field-label"><input type="checkbox" checked={settings.menuImageEnabled!==false} onChange={e=>SS({...settings,menuImageEnabled:e.target.checked})}/> إظهار كبسة القائمة في المتجر</label>
    <label className="admin-field-label">لون خلفية الكبسة<input className="field" type="color" value={settings.menuButtonBackground||"#171613"} onChange={e=>SS({...settings,menuButtonBackground:e.target.value})}/></label>
    <label className="admin-field-label">لون نص وأيقونة الكبسة<input className="field" type="color" value={settings.menuButtonText||"#ffffff"} onChange={e=>SS({...settings,menuButtonText:e.target.value})}/></label>
    <button type="button" style={{background:settings.menuButtonBackground,color:settings.menuButtonText,border:0,borderRadius:12,padding:"12px 24px",fontWeight:700}}>القائمة</button>
  </div>
</div>
<div className="preference-panel" hidden={preference!=="banner"}>
            <div className="banner-device-editors">
              <section className="banner-device-editor">
                <h3>صور الديسكتوب</h3>
                <p className="admin-muted">استخدم صوراً عريضة تناسب شاشات الكمبيوتر واللابتوب.</p>
                <BannerEditor
                  title="صور الديسكتوب"
                  images={[settings.bannerDesktopUrl || settings.bannerUrl || "", ...(settings.bannerDesktopSlides?.length ? settings.bannerDesktopSlides : settings.bannerSlides ?? [])]}
                  change={(list) => SS((prev) => ({
                    ...prev,
                    bannerDesktopUrl: list[0] || "",
                    bannerDesktopSlides: list.slice(1),
                    bannerUrl: list[0] || "",
                    bannerSlides: list.slice(1),
                  }))}
                />
              </section>
              <section className="banner-device-editor">
                <h3>صور الموبايل</h3>
                <p className="admin-muted">استخدم صوراً طولية أو مربعة تناسب شاشة الهاتف. عند تركها فارغة سيستخدم المتجر صور الديسكتوب تلقائياً.</p>
                <BannerEditor
                  title="صور الموبايل"
                  images={[settings.bannerMobileUrl || "", ...(settings.bannerMobileSlides || [])]}
                  change={(list) => SS((prev) => ({
                    ...prev,
                    bannerMobileUrl: list[0] || "",
                    bannerMobileSlides: list.slice(1),
                  }))}
                />
              </section>
            </div>
            <label className="admin-field-label" style={{ marginTop: 14 }}>
              مدة الانتقال بين صور البانر (بالثواني)
              <input
                className="field"
                type="number"
                min={2}
                max={60}
                step={1}
                inputMode="numeric"
                value={settings.bannerIntervalSeconds ?? 5}
                onChange={(e) => SS({
                  ...settings,
                  bannerIntervalSeconds: e.target.value === "" ? 5 : Math.max(2, Math.min(60, Math.round(Number(e.target.value) || 5))),
                })}
              />
              <small className="admin-muted">تُطبّق المدة على جميع صور هذا المتجر، ويمكنك اختيار 2 إلى 60 ثانية.</small>
            </label>
            {settings.bannerUrl && (
              <div className="admin-banner-crop-editor">
                <h3>ضبط موضع البانر حسب الشاشة</h3>
                <p className="admin-muted">
                  حرّك المؤشرات أفقياً وعمودياً حتى تختار الجزء الظاهر من الصورة.
                  لكل جهاز ضبط مستقل.
                </p>
                <div className="banner-crop-grid">
                  <div className="banner-crop-panel">
                    <b>معاينة الكمبيوتر</b>
                    <div className="banner-crop-preview desktop">
                      <img
                        src={settings.bannerDesktopUrl || settings.bannerUrl}
                        alt="معاينة بانر الكمبيوتر"
                        style={{
                          objectPosition:
                            settings.bannerDesktopPosition || "50% 45%",
                        }}
                      />
                    </div>
                    <label>
                      يمين / يسار{" "}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={Number(
                          (settings.bannerDesktopPosition || "50% 45%")
                            .split(" ")[0]
                            .replace("%", ""),
                        )}
                        onChange={(e) =>
                          SS({
                            ...settings,
                            bannerDesktopPosition:
                              e.target.value +
                              "% " +
                              (
                                settings.bannerDesktopPosition || "50% 45%"
                              ).split(" ")[1],
                          })
                        }
                      />
                    </label>
                    <label>
                      فوق / تحت{" "}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={Number(
                          (settings.bannerDesktopPosition || "50% 45%")
                            .split(" ")[1]
                            ?.replace("%", ""),
                        )}
                        onChange={(e) =>
                          SS({
                            ...settings,
                            bannerDesktopPosition:
                              (
                                settings.bannerDesktopPosition || "50% 45%"
                              ).split(" ")[0] +
                              " " +
                              e.target.value +
                              "%",
                          })
                        }
                      />
                    </label>
                  </div>
                  <div className="banner-crop-panel">
                    <b>معاينة الموبايل</b>
                    <div className="banner-crop-preview mobile">
                      <img
                        src={settings.bannerMobileUrl || settings.bannerUrl}
                        alt="معاينة بانر الموبايل"
                        style={{
                          objectPosition:
                            settings.bannerMobilePosition || "62% 50%",
                        }}
                      />
                    </div>
                    <label>
                      يمين / يسار{" "}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={Number(
                          (settings.bannerMobilePosition || "62% 50%")
                            .split(" ")[0]
                            .replace("%", ""),
                        )}
                        onChange={(e) =>
                          SS({
                            ...settings,
                            bannerMobilePosition:
                              e.target.value +
                              "% " +
                              (
                                settings.bannerMobilePosition || "62% 50%"
                              ).split(" ")[1],
                          })
                        }
                      />
                    </label>
                    <label>
                      فوق / تحت{" "}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={Number(
                          (settings.bannerMobilePosition || "62% 50%")
                            .split(" ")[1]
                            ?.replace("%", ""),
                        )}
                        onChange={(e) =>
                          SS({
                            ...settings,
                            bannerMobilePosition:
                              (
                                settings.bannerMobilePosition || "62% 50%"
                              ).split(" ")[0] +
                              " " +
                              e.target.value +
                              "%",
                          })
                        }
                      />
                    </label>
                  </div>
                </div>
                <button
                  className="cat"
                  type="button"
                  onClick={() =>
                    SS({
                      ...settings,
                      bannerDesktopPosition: "50% 45%",
                      bannerMobilePosition: "62% 50%",
                    })
                  }
                >
                  إعادة ضبط موضع الصورة
                </button>
              </div>
            )}
</div>
<div className="preference-panel" hidden={preference!=="intro"}>
<div className="admin-social-settings">              <div style={{display:"grid",gap:8,margin:"12px 0"}}>
                  {([["showBannerTitle","إظهار عنوان البانر"],["showBannerDescription","إظهار وصف البانر"],["showBannerButton","إظهار زر اكتشف القائمة"]] as const).map(([key,label])=><label key={key}><input type="checkbox" checked={settings[key] !== false} onChange={e=>SS({...settings,[key]:e.target.checked})}/> {label}</label>)}
                  <label>شكل عرض المنتجات <select className="field" value={settings.productLayout || "grid"} onChange={e=>SS({...settings,productLayout:e.target.value})}><option value="grid">شبكة</option><option value="list">قائمة</option><option value="hybrid">مدمج</option></select></label>
                </div>
                <label className="admin-field-label">
                <input
                  type="checkbox"
                  checked={settings.showIntro !== false}
                  onChange={(e) =>
                    SS({ ...settings, showIntro: e.target.checked })
                  }
                />{" "}
                إظهار النص فوق البانر
              </label>
              <label className="admin-field-label">
                عنوان الترحيب
                <input
                  className="field"
                  maxLength={80}
                  value={settings.introTitle || ""}
                  onChange={(e) =>
                    SS({ ...settings, introTitle: e.target.value })
                  }
                />
              </label>
              <label className="admin-field-label">
                وصف الترحيب
                <input
                  className="field"
                  maxLength={160}
                  value={settings.introDescription || ""}
                  onChange={(e) =>
                    SS({ ...settings, introDescription: e.target.value })
                  }
                />
              </label>
              <label className="admin-field-label">
                ارتفاع البانر: {settings.bannerHeight || 230}px
                <input
                  type="range"
                  min="120"
                  max="420"
                  value={settings.bannerHeight || 230}
                  onChange={(e) =>
                    SS({ ...settings, bannerHeight: Number(e.target.value) })
                  }
                />
              </label></div>            <div className="admin-banner-style">
              <h3>وضوح النص والظل فوق البانر</h3>
              <p className="admin-muted">
                تحكم بدرجة التعتيم خلف الكتابة حتى تبقى واضحة فوق الصورة، واختر
                ألوان العنوان والنص.
              </p>
              <label className="admin-field-label">
                قوة الظل / التعتيم: {Number(settings.bannerShadow ?? 55)}%
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={Number(settings.bannerShadow ?? 55)}
                  onChange={(e) =>
                    SS({ ...settings, bannerShadow: Number(e.target.value) })
                  }
                />
              </label>
              <div className="admin-theme-grid">
                {[
                  ["bannerTextColor", "لون نص البانر", "#ffffff"],
                  [
                    "bannerAccentColor",
                    "لون اسم المتجر والعنوان المميز",
                    "#f0c45f",
                  ],
                ].map(([key, title, fallback]) => (
                  <label className="admin-theme-color" key={key}>
                    <span>{title}</span>
                    <input
                      type="color"
                      value={(settings as any)[key] || fallback}
                      onChange={(e) =>
                        SS({ ...settings, [key]: e.target.value })
                      }
                    />
                    <code>{(settings as any)[key] || fallback}</code>
                  </label>
                ))}
              </div>
              <div
                className="admin-theme-preview"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(0,0,0," +
                    Number(settings.bannerShadow ?? 55) / 100 +
                    "),rgba(0,0,0," +
                    Number(settings.bannerShadow ?? 55) / 100 +
                    ")),url(" +
                    settings.bannerUrl +
                    ")",
                  backgroundSize: "cover",
                  backgroundPosition:
                    settings.bannerDesktopPosition || "50% 45%",
                  color: settings.bannerTextColor || "#fff",
                  minHeight: 130,
                  display: "grid",
                  alignContent: "center",
                  padding: 18,
                }}
              >
                <b
                  style={{
                    color: settings.bannerAccentColor || "#f0c45f",
                    fontSize: 12,
                  }}
                >
                  {settings.restaurantName || "اسم المتجر"}
                </b>
                <strong style={{ fontSize: 22, textShadow: "0 2px 8px #0008" }}>
                  مرحباً بكم في {settings.restaurantName || "المتجر"}
                </strong>
                <span>معاينة وضوح النص على البانر</span>
              </div>
            </div>
</div>
<div className="preference-panel" hidden={preference!=="delivery"}>
              <div className="admin-order-settings">
                <h3>إعدادات التوصيل والاستلام</h3>
                <p className="admin-muted">
                  حدد طرق استلام الطلبات المتاحة لزبائن هذا المتجر.
                </p>
                <label className="admin-field-label">
                  <input
                    type="checkbox"
                    checked={settings.deliveryEnabled !== false}
                    onChange={(e) =>
                      SS({ ...settings, deliveryEnabled: e.target.checked })
                    }
                  />{" "}
                  تفعيل التوصيل إلى الزبون
                </label>
                <label className="admin-field-label">
                  <input
                    type="checkbox"
                    checked={settings.pickupEnabled !== false}
                    onChange={(e) =>
                      SS({ ...settings, pickupEnabled: e.target.checked })
                    }
                  />{" "}
                  تفعيل الاستلام من المتجر / المطعم
                </label>
                <label className="admin-field-label">
                  <input
                    type="checkbox"
                    checked={!!settings.dineInEnabled}
                    onChange={(e) =>
                      SS({ ...settings, dineInEnabled: e.target.checked })
                    }
                  />{" "}
                  تفعيل الطلب داخل المطعم برقم الطاولة
                </label>
                <label
                  className="admin-field-label"
                  style={{
                    marginTop: 12,
                    color: settings.orderingPaused ? "#b33" : "inherit",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={!!settings.orderingPaused}
                    onChange={(e) =>
                      SS({ ...settings, orderingPaused: e.target.checked })
                    }
                  />{" "}
                  إيقاف استقبال الطلبات مؤقتاً
                </label></div>
</div>
<div className="preference-panel" hidden={preference!=="payment"}>
              <div className="admin-order-settings">                <h3>إعدادات الدفع</h3>
                <p className="admin-muted">
                  اختر طرق الدفع التي تريد إتاحتها للزبائن.
                </p>
                <label className="admin-field-label">
                  <input
                    type="checkbox"
                    checked={settings.cashEnabled !== false}
                    onChange={(e) =>
                      SS({ ...settings, cashEnabled: e.target.checked })
                    }
                  />{" "}
                  الدفع نقداً (كاش)
                </label>
                <label className="admin-field-label">
                  <input
                    type="checkbox"
                    checked={!!settings.cliqEnabled}
                    onChange={(e) =>
                      SS({ ...settings, cliqEnabled: e.target.checked })
                    }
                  />{" "}
                  تفعيل الدفع عبر CliQ
                </label>
                {settings.cliqEnabled && (
                  <div className="admin-cliq-fields">
                    <label className="admin-field-label">
                      اسم صاحب حساب CliQ
                      <input
                        className="field"
                        maxLength={100}
                        value={settings.cliqName || ""}
                        onChange={(e) =>
                          SS({ ...settings, cliqName: e.target.value })
                        }
                        placeholder="اسم صاحب الحساب"
                      />
                    </label>
                    <label className="admin-field-label">
                      معرّف CliQ أو رقم الهاتف
                      <input
                        className="field"
                        maxLength={100}
                        value={settings.cliqAlias || ""}
                        onChange={(e) =>
                          SS({ ...settings, cliqAlias: e.target.value })
                        }
                        placeholder="مثال: alias أو رقم CliQ"
                      />
                    </label>
                    <label className="admin-field-label">
                      البنك أو المحفظة
                      <input
                        className="field"
                        maxLength={120}
                        value={settings.cliqBank || ""}
                        onChange={(e) =>
                          SS({ ...settings, cliqBank: e.target.value })
                        }
                        placeholder="اسم البنك أو المحفظة"
                      />
                    </label>
                    <label className="admin-field-label">
                      تعليمات إضافية للزبون
                      <textarea
                        className="field"
                        maxLength={500}
                        value={settings.cliqInstructions || ""}
                        onChange={(e) =>
                          SS({ ...settings, cliqInstructions: e.target.value })
                        }
                        placeholder="مثلاً: حوّل المبلغ واكتب رقم الطلب في وصف التحويل."
                      />
                    </label>
                  </div>
                )}
              </div>
</div>
<div className="preference-panel" hidden={preference!=="alerts"}>
<div className="admin-social-settings"><h3>تنبيهات الطلبات على هذا الجهاز</h3>              <label className="admin-field-label">
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => {
                    SE(e.target.checked);
                    try {
                      localStorage.setItem(
                        "sound:" + tenantSlug,
                        e.target.checked ? "on" : "off",
                      );
                    } catch {}
                    if (e.target.checked) void ring();
                  }}
                />{" "}
                تنبيه صوتي عند وصول طلب جديد
              </label>
              <label><input type="checkbox" checked={repeat} onChange={e=>{setRepeat(e.target.checked);try{localStorage.setItem("repeat:"+tenantSlug,e.target.checked?"on":"off")}catch{}}}/> تذكير كل ٣٠ ثانية حتى الاطلاع على الطلبات الجديدة</label>
              <button className="cat" onClick={ring}>
                اختبار الصوت
              </button><span role="status">{audioNotice}</span></div>
</div>
<div className="preference-panel" hidden={preference!=="promotions"}>
{tools.features.promotions && <OperationSettings section="promotions" key={JSON.stringify(tools.config.promotions)} slug={tenantSlug} config={tools.config} save={saveTool} print={printOrder}/>}
</div>
<div className="preference-panel" hidden={preference!=="reviews"}>
{tools.features.reviews && <OperationSettings section="reviews" key={JSON.stringify(tools.config.reviews)} slug={tenantSlug} config={tools.config} save={saveTool} print={printOrder}/>}
</div>
<div className="preference-panel" hidden={preference!=="printing"}>
{tools.features.printing && <OperationSettings section="printing" key={JSON.stringify(tools.config.printing)} slug={tenantSlug} config={tools.config} save={saveTool} print={printOrder}/>}
</div>
<div className="preference-panel" hidden={preference!=="kds"}>
{tools.features.kds && <OperationSettings section="kds" key={JSON.stringify(tools.config.kds)} slug={tenantSlug} config={tools.config} save={saveTool} print={printOrder}/>}
</div>
{!["alerts","printing","kds","reviews","promotions"].includes(preference)&&<div className="preferences-save">
            <button
              type="button"
              className="primary admin-save-settings"
              onClick={save}
              disabled={saving}
              aria-busy={saving}
            >
              {saving ? "جارٍ الحفظ والتحقق…" : "حفظ الإعدادات"}
            </button>
            {err && (
              <p
                className="admin-save-feedback"
                role="status"
                aria-live="polite"
              >
                {err}
              </p>
            )}
</div>}
</section>
        )}
        {tab === "qr" && (
          <section className="card">
            <h2>رمز QR الموحّد للمتجر</h2><p className="admin-muted">استخدم نفس الرمز لكل الطاولات. يحدد العميل رقم الطاولة عند الطلب.</p><input className="field" readOnly value={typeof window !== "undefined"?getStoreMenuUrl():""}/><button className="primary" onClick={makeQR}>
              إنشاء رمز QR
            </button>
            {qr && (
              <div style={{ marginTop: 20, textAlign: "center" }}>
                <PrintCard qr={qr} url={getStoreMenuUrl()} store={settings}/>
                <a
                  className="primary"
                  style={{ display: "inline-block", marginTop: 12 }}
                  href={qr}
                  download="menu-qr.png"
                >
                  تحميل PNG
                </a>
                {qrSvg && (
                  <a
                    className="cat"
                    style={{ display: "inline-flex", margin: 12 }}
                    href={
                      "data:image/svg+xml;charset=utf-8," +
                      encodeURIComponent(qrSvg)
                    }
                    download="menu-qr.svg"
                  >
                    تحميل SVG
                  </a>
                )}

              </div>
            )}
          </section>
        )}
        {err && tab !== "settings" && <p>{err}</p>}
      </div>
    </main>
  );
}
function useStoreTools(slug:string,restaurantName:string,enabled:boolean){
  const [tools, T] = useState<any>({ features: {}, config: {} });
  async function save(patch?: any) {
    try {
      const r = await fetch("/api/admin/tools", {
        method: patch ? "POST" : "GET",
        headers: { "x-tenant-slug": slug, "Content-Type": "application/json" },
        body: patch ? JSON.stringify(patch) : undefined,
      });
      if (!r.ok) throw Error();
      const d = await r.json();
      T({ ...d, config: d.config || {} });
    } catch {
      if(!patch) T({features:{},config:{},failure:true}); else alert("تعذر الحفظ، تحقق من الصلاحيات والقيم");
    }
  }
  useEffect(() => {
    if(enabled) void save(); else T({features:{},config:{}});
  }, [slug,enabled]);
  const printOrder = (
    o: Order,
    kitchen = false,
    paper = tools.features.printing ? tools.config.printing : null,
  ) => {
    if (kitchen)
      o = {
        ...o,
        customerName: "",
        customerPhone: "",
        deliveryAddress: "",
        driverName: "",
      };
    if (
      paper &&
      (!["58", "80", "A4"].includes(paper.width) ||
        ![paper.font, paper.margin].every(Number.isInteger))
    )
      return;
    const styles =
      (paper
        ? "@page{size:" +
          (paper.width === "A4" ? "A4" : "auto") +
          ";margin:" +
          paper.margin +
          "mm}body{padding:0}.receipt{width:" +
          (paper.width === "A4"
            ? "100%"
            : Number(paper.width) - 2 * paper.margin + "mm") +
          ";overflow-wrap:anywhere}.receipt *{font-size:" +
          paper.font +
          "px!important;padding:2px}.meta{display:block}table{table-layout:fixed}"
        : "") +
      (kitchen
        ? ".meta div:nth-child(1),.meta div:nth-child(2),.meta div:nth-child(6),.meta div:nth-child(7){display:none}"
        : "");

    const w = window.open("", "_blank", "width=760,height=800");
    if (!w) {
      alert("يرجى السماح بالنوافذ المنبثقة لطباعة الطلب");
      return;
    }
    const esc = (v: any) =>
      String(v ?? "").replace(
        /[&<>"']/g,
        (ch) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[ch]!,
      );
    const statusLabels: Record<string, string> = {
      new: "جديد",
      confirmed: "مؤكد",
      preparing: "قيد التحضير",
      ready: "جاهز",
      out_for_delivery: "في الطريق",
      completed: "مكتمل",
      cancelled: "ملغي",
    };
    const items = (o.items || [])
      .map((i) =>
        kitchen
          ? `<tr><td>${esc([i.name, ...(i.choices || []), i.note].filter(Boolean).join(" · "))}</td><td>${Number(i.quantity) || 0}</td></tr>`
          : `<tr><td>${esc([i.name, ...(i.choices || []), i.note].filter(Boolean).join(" · "))}</td><td>${Number(i.quantity) || 0}</td><td>${Number(i.price || 0).toFixed(3)} د.أ</td><td>${((Number(i.quantity) || 0) * (Number(i.price) || 0)).toFixed(3)} د.أ</td></tr>`,
      )
      .join("");
    w.document.write(
      `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${kitchen ? "تذكرة مطبخ" : "فاتورة"} ${esc(o.orderNumber)}</title><style>*{box-sizing:border-box}body{font-family:Arial,Tahoma,sans-serif;color:#171717;margin:0;padding:28px;direction:rtl}.receipt{max-width:680px;margin:auto}.head{text-align:center;border-bottom:2px solid #222;padding-bottom:16px;margin-bottom:18px}.head h1{margin:0 0 6px;font-size:25px}.muted{color:#555;font-size:13px}.meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0}.meta div{border:1px solid #ddd;padding:10px;border-radius:7px}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #ccc;padding:10px;text-align:right;font-size:14px}th{background:#f2f2f2}.total{font-size:21px;font-weight:bold;text-align:left;margin-top:18px;border-top:2px solid #222;padding-top:14px}.foot{text-align:center;margin-top:30px;font-size:12px;color:#666}@media print{body{padding:0}.receipt{max-width:none}@page{size:auto;margin:12mm}}${styles}</style></head><body><main class="receipt"><header class="head"><h1>${esc(restaurantName)}</h1><div>${kitchen ? "تذكرة المطبخ" : "فاتورة الطلب"}</div><div class="muted">رقم الطلب: ${esc(o.orderNumber)}</div></header><section class="meta"><div><b>اسم العميل:</b><br>${esc(o.customerName)}</div><div><b>رقم الهاتف:</b><br>${esc(o.customerPhone)}</div><div><b>التاريخ:</b><br>${esc(new Date(o.createdAt).toLocaleString("ar-JO"))}</div><div><b>حالة الطلب:</b><br>${esc(statusLabels[o.status] || o.status)}</div><div><b>طريقة الاستلام:</b><br>${esc(o.fulfillmentType === "delivery" ? "توصيل" : o.fulfillmentType === "dinein" ? "داخل المطعم" : "استلام من المتجر")}${o.fulfillmentType === "dinein" ? "<br><b>رقم الطاولة: " + esc(o.tableNumber || "—") + "</b>" : ""}</div><div><b>عنوان التوصيل:</b><br>${esc(o.deliveryAddress || "—")}</div><div><b>طريقة الدفع:</b><br>${esc(o.paymentMethod === "cliq" ? "CliQ" : "كاش")}</div><div><b>وقت التحضير:</b><br>${esc(o.prepTimeMinutes ? o.prepTimeMinutes + " دقيقة" : "—")}</div><div><b>ملاحظات العميل:</b><br>${esc(o.notes || "—")}</div><div><b>سبب الإلغاء:</b><br>${esc(o.rejectionReason || "—")}</div></section><h3>الأصناف</h3><table><thead><tr>${kitchen ? "<th>الصنف</th><th>الكمية</th>" : "<th>الصنف</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th>"}</tr></thead><tbody>${items || '<tr><td colspan="4">لا توجد أصناف</td></tr>'}</tbody></table>${kitchen ? "" : '<div class="total">الإجمالي: ' + Number(o.total || 0).toFixed(3) + " دينار أردني</div>"}<footer class="foot">شكراً لطلبكم من ${esc(restaurantName)}</footer></main><script>window.onload=()=>{window.focus();window.print()}</script></body></html>`,
    );
    w.document.close();
  };
return {tools,saveTool:save,printOrder};
}
function Orders({
  slug,
  rows,
  status,
  onDelete,
  allowDelete = false,
  operations,
}: {
  slug: string;
  rows: Order[];
  status: (id: string, s: string) => void;
  onDelete?: (id: string) => void;
  allowDelete?: boolean;
  operations:ReturnType<typeof useStoreTools>;
}) {
const {tools,printOrder}=operations;
  return (
    <>
{tools.features.kds && tools.config.kds && <Operations slug={slug} status={status} print={printOrder}/>}
      <div className="admin-table-wrap compact-orders">
        <table className="admin-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>العميل</th>
              <th>تفاصيل الطلب</th>
              <th>التاريخ</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th>طباعة</th>
              {allowDelete && <th>إجراء</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o._id}>
                <td>{o.orderNumber}</td>
                <td>
                  {o.customerName}
                  <br />
                  {o.customerPhone}
                </td>
                <td>
                  <div>
                    {(o.items || [])
                      .map(
                        (i) =>
                          [i.name, ...(i.choices || []), i.note]
                            .filter(Boolean)
                            .join(" · ") +
                          " × " +
                          i.quantity,
                      )
                      .join("، ") || "—"}
                  </div>
                  <small>
                    {o.fulfillmentType === "delivery"
                      ? "توصيل"
                      : o.fulfillmentType === "dinein"
                        ? "داخل المطعم"
                        : "استلام من المتجر"}
                    {o.fulfillmentType === "dinein" && (
                      <strong
                        style={{
                          display: "inline-block",
                          marginInlineStart: 6,
                          padding: "3px 9px",
                          borderRadius: 8,
                          background: "#fff0d5",
                          color: "#8a4b08",
                          fontWeight: 800,
                        }}
                      >
                        طاولة {o.tableNumber || "—"}
                      </strong>
                    )}{" "}
                    · {o.paymentMethod === "cliq" ? "CliQ" : "كاش"} · {o.paymentStatus==="paid"?"مدفوع":o.paymentStatus==="pending_verification"?"قيد التحقق":"غير مدفوع"}
                    {o.deliveryAddress ? " · " + o.deliveryAddress : ""}
                    {o.prepTimeMinutes
                      ? " · تحضير " + o.prepTimeMinutes + " د"
                      : ""}
                  </small>
                  {o.notes && (
                    <div>
                      <small>ملاحظات: {o.notes}</small>
                    </div>
                  )}
                  {o.rejectionReason && (
                    <div>
                      <small>سبب الإلغاء: {o.rejectionReason}</small>
                    </div>
                  )}
                </td>
                <td>{new Date(o.createdAt).toLocaleString("ar-JO")}</td>
                <td>{o.total.toFixed(3)} د.أ</td>
                <td>
                  <select
                    className="admin-status-select"
                    value={o.status}
                    onChange={(e) => status(o._id, e.target.value)}
                  >
                    <option value="new">جديد</option>
                    <option value="confirmed">مؤكد</option>
                    <option value="preparing">قيد التحضير</option>
                    <option value="ready">جاهز</option>
                    {o.fulfillmentType === "delivery" && (
                      <option value="out_for_delivery">خرج للتوصيل</option>
                    )}
                    <option value="completed">مكتمل</option>
                    <option value="cancelled">ملغي</option>
                  </select>
                </td>
                <td>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="cat"
                      onClick={() => printOrder(o)}
                      aria-label={"طباعة فاتورة " + o.orderNumber}
                    >
                      <Printer size={15} /> فاتورة
                    </button>
                    <button
                      type="button"
                      className="cat"
                      onClick={() => printOrder(o, true)}
                      aria-label={"طباعة تذكرة مطبخ " + o.orderNumber}
                    >
                      تذكرة مطبخ
                    </button>
                  </div>
                </td>
                {allowDelete && (
                  <td>
                    <button
                      type="button"
                      className="cat danger"
                      onClick={() => onDelete?.(o._id)}
                      aria-label={"حذف الطلب " + o.orderNumber}
                    >
                      <Trash2 size={15} /> حذف
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p>لا توجد طلبات حتى الآن.</p>}
      </div>
    </>
  );
}
