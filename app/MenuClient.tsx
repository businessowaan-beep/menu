"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Search, MoreHorizontal, ChefHat, Bike, ShieldCheck, Star, Check,
  Plus,
  Minus,
  ShoppingBag,
  Phone,
  Utensils,
  ChevronLeft,
  X,
  CheckCircle2,
  Share2,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Facebook,
  Instagram,
  Youtube,
  Music2,
  Camera,
  Globe,
  Home as HomeIcon,
  Grid2X2,
  House,
  LayoutGrid,
  ShoppingCart,
  Info,
  MapPin,
} from "lucide-react";

function luminance(color: string) {
  const hex = color.replace(/^#/, "");
  const value = hex.length === 3 ? hex.replace(/./g, c => c + c) : hex;
  const channels = [0,2,4].map(i => {
    const n = parseInt(value.slice(i,i+2),16)/255;
    return n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4;
  });
  return channels[0]*.2126 + channels[1]*.7152 + channels[2]*.0722;
}

import { Banner } from "./Banner";
import { Options } from "./Options";
import { Extras, available, priced } from "@/lib/options";
type Product = Extras & {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  imageUrl?: string;
  imagePosition?: string;
  imageFit?: string;
};
type CartItem = {
  key: string;
  selection: number[][];
  choices: string[];
  note: string;
  product: Product;
  qty: number;
};
const socialIconMap: Record<string, any> = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  tiktok: Music2,
  snapchat: Camera,
};
const socialLabelMap: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  snapchat: "Snapchat",
};
type MenuInitialData = {
  categoryImages?: Record<string, string>;
  ratings?: {average:number; count:number} | null;
  promotions?: boolean;
  storefrontStyle: string;
  mapUrl: string;
  mapLabel: string;
  showMap: boolean;
  showIntro: boolean;
  introTitle: string;
  introDescription: string;
  menuImageVersion?: string;
  menuImageEnabled?: boolean;
  menuButtonBackground?: string;
  menuButtonText?: string;
  bannerHeight: number;
  productColumns: number;
  stickyCategories: boolean;
  showBottomNav: boolean;
  bottomNavBackground: string;
  products: Product[];
  categories: string[];
  whatsappPhone: string;
  contactPhone: string;
  bannerUrl: string;
  bannerSlides?: string[];
  bannerDesktopUrl?: string;
  bannerDesktopSlides?: string[];
  bannerMobileUrl?: string;
  bannerMobileSlides?: string[];
  bannerIntervalSeconds?: number;
  bannerDesktopPosition: string;
  bannerMobilePosition: string;
  restaurantName: string;
  logoUrl: string;
  headerBackground: string;
  headerText: string;
  primaryColor: string;
  accentColor: string;
  pageBackground: string;
  cardBackground: string;
  textColor: string;
  buttonBackground: string;
  buttonText: string;
  bannerTextColor: string;
  bannerAccentColor: string;
  bannerShadow: number;
  showBannerTitle?: boolean; showBannerDescription?: boolean; showBannerButton?: boolean; productLayout?: string;
  categoryBackground: string;
  categoryText: string;
  categoryActiveBackground: string;
  categoryActiveText: string;
  categoryTagBackground: string;
  categoryTagText: string;
  description: string;
  email: string;
  address: string;
  website: string;
  footerText: string;
  socialLinks: Record<string, string>;
  socialMessage: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  dineInEnabled: boolean;
  orderingPaused: boolean;
  cashEnabled: boolean;
  cliqEnabled: boolean;
  cliqName: string;
  cliqAlias: string;
  cliqBank: string;
  cliqInstructions: string;
  storeAddress: string;
};
export default function Home({
  initialData,
  tenantSlug = "royal",
}: {
  initialData: MenuInitialData;
  tenantSlug?: string;
}) {
  const logoUrl =
    initialData.logoUrl ||
    (tenantSlug === "royal"
      ? "https://res.cloudinary.com/dyhbzxjvi/image/upload/v1795618682/Glossy_Royal_Arabic_Restaurant_Emblem_gojnwn.webp"
      : "");
    const bg = luminance(initialData.bottomNavBackground || initialData.headerBackground || "#171613");
  const navText = bg > .179 ? "#000" : "#fff";
  const navActive = [initialData.buttonBackground, initialData.primaryColor, initialData.accentColor].find(color => {
    if (!color) return false;
    const fg = luminance(color);
    return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05) >= 4.5;
  }) || navText;
  const modern = true;
  const [infoOpen, setInfoOpen] = useState(false);
  const [menuImageOpen, setMenuImageOpen] = useState(false);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuImageOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuImageOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", onKey); };
  }, [menuImageOpen]);
  const mapHref = (() => {
    try {
      const u = new URL(initialData.mapUrl);
      return u.protocol === "https:" &&
        [
          "google.com",
          "www.google.com",
          "maps.google.com",
          "maps.app.goo.gl",
          "goo.gl",
          "www.google.com.jo",
          "maps.google.com.jo",
        ].includes(u.hostname)
        ? u.href
        : "";
    } catch {
      return "";
    }
  })();
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>(initialData.products),
    [cats, setCats] = useState(["الكل", ...initialData.categories]),
    [cat, setCat] = useState("الكل"),
    [search, setSearch] = useState(""),
    [coupon, Coupon] = useState(""),
    [cart, setCart] = useState<CartItem[]>([]),
    [cartOpen, setCartOpen] = useState(false),
    [name, setName] = useState(""),
    [phone, setPhone] = useState(""),
    [notes, setNotes] = useState(""),
    [fulfillmentType, setFulfillmentType] = useState<
      "delivery" | "pickup" | "dinein" | ""
    >(
      typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("table") &&
        initialData.dineInEnabled
        ? "dinein"
        : initialData.deliveryEnabled
          ? ""
          : initialData.pickupEnabled
            ? "pickup"
            : initialData.dineInEnabled
              ? "dinein"
              : "",
    ),
    [deliveryAddress, setDeliveryAddress] = useState(""),
    [tableNumber, setTableNumber] = useState(
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("table") || ""
        : "",
    ),
    [paymentMethod, setPaymentMethod] = useState<"cash" | "cliq">(
      initialData.cashEnabled ? "cash" : "cliq",
    ),
    [message, setMessage] = useState(""),
    [missingFields, setMissingFields] = useState<Array<"name" | "phone">>([]),
    [busy, setBusy] = useState(false),
    [contact, setContact] = useState(initialData.contactPhone),
    [whatsappPhone, setWhatsappPhone] = useState(initialData.whatsappPhone),
    [bannerUrl, setBannerUrl] = useState(initialData.bannerUrl),
    [socialLinks, setSocialLinks] = useState(initialData.socialLinks),
    [socialMessage, setSocialMessage] = useState(initialData.socialMessage),
    [restaurantName, setRestaurantName] = useState(initialData.restaurantName),
    [orderNo, setOrderNo] = useState(""),
    [whatsappOrderUrl, setWhatsappOrderUrl] = useState(""),
    [requestId, setRequestId] = useState(""),
    [selectedProduct, setSelectedProduct] = useState<Product | null>(null),
    [detailQty, setDetailQty] = useState(1),
    [pushSubscription, setPushSubscription] =
      useState<PushSubscriptionJSON | null>(null),
    [pushMessage, setPushMessage] = useState(""),
    [pushBusy, setPushBusy] = useState(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "category",
    );
    if (requested && initialData.categories.includes(requested))
      setCat(requested);
  }, [initialData.categories]);
  async function enableOrderNotifications() {
    setPushBusy(true);
    setPushMessage("");
    try {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      )
        throw new Error("هذا المتصفح لا يدعم إشعارات الويب على هذا الجهاز.");
      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicKey)
        throw new Error("إشعارات المتصفح لم تُجهّز بعد على الخادم.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted")
        throw new Error(
          "لم يتم السماح بالإشعارات. يمكنك تغيير الإذن من إعدادات المتصفح.",
        );
      const registration = await navigator.serviceWorker.register("/sw.js");
      const ready = await navigator.serviceWorker.ready;
      let subscription = await ready.pushManager.getSubscription();
      if (!subscription) {
        const padding = "=".repeat((4 - (publicKey.length % 4)) % 4);
        const raw = atob(
          (publicKey + padding).replace(/-/g, "+").replace(/_/g, "/"),
        );
        const key = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) key[i] = raw.charCodeAt(i);
        subscription = await ready.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        });
      }
      setPushSubscription(subscription.toJSON());
      setPushMessage("تم تفعيل إشعارات الطلبات على هذا الجهاز.");
    } catch (error) {
      setPushMessage(
        error instanceof Error
          ? error.message
          : "تعذر تفعيل الإشعارات على هذا الجهاز.",
      );
    } finally {
      setPushBusy(false);
    }
  }

  function chooseCategory(value: string) {
    setCat(value);
    const u = new URL(window.location.href);
    if (value === "الكل") u.searchParams.delete("category");
    else u.searchParams.set("category", value);
    window.history.replaceState({}, "", u.toString());
  }

  const cartKey = "menu:cart:v1:" + tenantSlug;
  const [loadedKey, setLoadedKey] = useState("");
  useEffect(() => {
    const restored: CartItem[] = [];
    try {
      const rows = JSON.parse(localStorage.getItem(cartKey) || "[]");
      const catalog = new Map(products.map((p) => [p._id, p]));
      if (Array.isArray(rows))
        for (const row of rows) {
          const p = catalog.get(row?.id);
          if (!p || !available(p)) continue;
          const { selection, note, qty, choices } = row;
          if (
            !Number.isInteger(qty) ||
            qty < 1 ||
            qty > 50 ||
            typeof note !== "string" ||
            note.length > 250 ||
            !Array.isArray(selection)
          )
            continue;
          const line = priced(p, selection);
          // Option indices may refer to different items after catalogue edits.
          if (!line || JSON.stringify(line.choices) !== JSON.stringify(choices))
            continue;
          restored.push({
            key: JSON.stringify([p._id, selection, note]),
            selection,
            note,
            qty,
            choices: line.choices,
            product: { ...p, price: line.price },
          });
        }
    } catch {}
    setCart(restored);
    setLoadedKey(cartKey);
  }, [cartKey, products]);
  useEffect(() => {
    if (loadedKey !== cartKey) return;
    try {
      if (!cart.length) localStorage.removeItem(cartKey);
      else
        localStorage.setItem(
          cartKey,
          JSON.stringify(
            cart.map(({ product, selection, note, qty, choices }) => ({
              id: product._id,
              selection,
              note,
              qty,
              choices,
            })),
          ),
        );
    } catch {}
  }, [loadedKey, cartKey, cart]);
  const [shareMsg, setShareMsg] = useState("");
  useEffect(() => {
    const item = initialData.products.find(
      (p: Product) => location.hash === "#item-" + p._id,
    );
    if (item) openProduct(item);
  }, [initialData.products]);
  useEffect(() => {
    if (!selectedProduct) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProduct(null);
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = before;
      document.removeEventListener("keydown", escape);
      if (location.hash.startsWith("#item-"))
        history.replaceState(
          history.state,
          "",
          location.pathname + location.search,
        );
    };
  }, [selectedProduct]);
  async function shareItem(p: Product) {
    const url = location.origin + location.pathname + "#item-" + p._id;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setShareMsg("تم نسخ الرابط");
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError")
        window.prompt("انسخ رابط المنتج", url);
    }
  }
  const normalizeSearch = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u064b-\u065f\u0670]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim();
  const tokenDistance = (a: string, b: string) => {
    if (a === b) return 0;
    if (Math.abs(a.length-b.length)>2) return 3;
    let prev = Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const next=[i];
      for(let j=1;j<=b.length;j++) next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
      prev=next;
    }
    return prev[b.length];
  };
  const visible = useMemo(
    () => {
      const terms = normalizeSearch(search).split(" ").filter(Boolean);
      return products.map(p => {
        const name = normalizeSearch(p.name);
        const hay = normalizeSearch([p.name, p.category, p.description || ""].join(" "));
        const tokens = hay.split(" ");
        let score = 0;
        const match = terms.every(t => {
          if(name.includes(t)){score+=5;return true;}
          if(hay.includes(t)){score+=2;return true;}
          if(t.length<3) return false;
          const closest = tokens.reduce((best,word)=>Math.min(best,tokenDistance(t,word)),3);
          if(closest<=1){score+=1;return true;}
          return false;
        });
        return {p,score,match};
      }).filter(x=>(cat==="الكل" || x.p.category===cat) && x.match).sort((a,b)=>b.score-a.score).map(x=>x.p);
    },
    [products, cat, search],
  );
  const total = cart.reduce((s, x) => s + x.qty * x.product.price, 0),
    count = cart.reduce((s, x) => s + x.qty, 0);
  const [quote,setQuote] = useState<{key:string; subtotal?:number;discount?:number;total?:number;error?:string}>();
  const quoteKey = cartOpen && count ? JSON.stringify({
    preview:true, tenantSlug, coupon:coupon.trim(),
    items:cart.map(x=>({selection:x.selection,productId:x.product._id,quantity:x.qty}))
  }) : "";
  const preview = quoteKey && quote?.key===quoteKey ? quote : undefined;
  useEffect(()=>{
    setQuote(undefined);
    if(!quoteKey) return;
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      try{
        const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:quoteKey,signal:controller.signal});
        const result=await r.json();
        if(!controller.signal.aborted) setQuote({...result,key:quoteKey});
      }catch{
        if(!controller.signal.aborted)setQuote({key:quoteKey,error:"تعذر التحقق من الخصم، حاول مجدداً"});
      }
    },350);
    return ()=>{clearTimeout(timer);controller.abort()};
  },[quoteKey]);

  const [showScores, setShowScores] = useState(false);
  const ratings = initialData.ratings;
  useEffect(() => {
    if (!cartOpen) return;
    const root = document.documentElement;
    const y = window.scrollY;
    root.classList.add("menu-cart-open");
    document.body.style.setProperty("--menu-offset", -y + "px");
    return () => {
      root.classList.remove("menu-cart-open");
      document.body.style.removeProperty("--menu-offset");
      window.scrollTo({ top: y, behavior: "instant" });
    };
  }, [cartOpen]);

  function showHome() {
    setCartOpen(false);
    setInfoOpen(false);
    setSelectedProduct(null);
    chooseCategory("الكل");
    setSearch("");
    window.requestAnimationFrame(() =>
      window.scrollTo({ top: 0, behavior: "smooth" }),
    );
  }
  function openProduct(p: Product) {
    setShowScores(false);
    setShareMsg("");
    setSelectedProduct(p);
    setDetailQty(1);
  }
  function flyToCart(source: HTMLElement, product: Product) {
    if (!source.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const origin = source.getBoundingClientRect();
    requestAnimationFrame(() => {
      const target = Array.from(document.querySelectorAll<HTMLElement>(".nav-cart-icon, .cart-dock-icon, .header-bag"))
        .find(el => el.offsetWidth && el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0);
      if (!target) return;
      const end = target.getBoundingClientRect();
      const x = origin.left + origin.width / 2, y = origin.top + origin.height / 2;
      const dx = end.left + end.width / 2 - x, dy = end.top + end.height / 2 - y;
      const dot = document.createElement("div");
      dot.setAttribute("aria-hidden","true");
      dot.style.cssText = "position:fixed;pointer-events:none;z-index:9999;width:44px;height:44px;border-radius:50%;overflow:hidden;background:var(--store-card-bg,#fff);color:var(--store-primary,#a67c45);border:2px solid white;box-shadow:0 4px 12px #0003;font:bold 26px/40px sans-serif;text-align:center";
      dot.style.left = x-22+"px";
      dot.style.top = y-22+"px";
      if(product.imageUrl){
        const img = new Image();
        img.src = product.imageUrl;
        img.style.cssText = "width:100%;height:100%;object-fit:cover";
        dot.append(img);
      } else dot.textContent="+";
      document.body.append(dot);
      const flight = dot.animate([{}, { transform:"translate("+dx*.45+"px,"+(dy*.4-60)+"px) scale(.9)" },
        {transform:"translate("+dx+"px,"+dy+"px) scale(.28)",opacity:.45}],{duration:510,easing:"ease-in-out"});
      flight.oncancel=()=>dot.remove();
      flight.onfinish=()=>{
        dot.remove();
        target.animate([{scale:"1"},{scale:"1.25"},{scale:"1"}],220);
      };
    });
  }
  function add(p: Product, selection: number[][] = [], note = "", source?: HTMLElement, amount=1) {
    const line = priced(p, selection);
    if (!line || !available(p)) return;
    const key = JSON.stringify([p._id, selection, note]);
    if(cart.find(x=>x.key===key)?.qty===50) return;
    if(source) flyToCart(source,p);
    setCart((a) =>
      a.some((x) => x.key === key)
        ? a.map((x) =>
            x.key === key ? { ...x, qty: Math.min(50, x.qty + amount) } : x,
          )
        : [
            ...a,
            {
              key,
              selection,
              note,
              choices: line.choices,
              product: { ...p, price: line.price },
              qty: Math.min(amount,50),
            },
          ],
    );
    setAddedProductId(p._id);
    window.setTimeout(() => setAddedProductId(null), 700);
  }
  function change(id: string, n: number) {
    setCart((a) =>
      a
        .map((x) => (x.key === id ? { ...x, qty: Math.min(50, x.qty + n) } : x))
        .filter((x) => x.qty > 0),
    );
  }
  const sending = useRef(false);
  async function checkout() {
    if (initialData.orderingPaused) {
      setMessage("المتجر متوقف مؤقتاً عن استقبال الطلبات.");
      return;
    }
    const missing = [
      ...(!name.trim() ? ["name" as const] : []),
      ...(!phone.trim() ? ["phone" as const] : []),
    ];
    if (missing.length) {
      setMissingFields(missing);
      setMessage(
        missing.length === 2
          ? "يرجى تعبئة الاسم ورقم الهاتف قبل تأكيد الطلب."
          : missing[0] === "name"
            ? "يرجى إدخال الاسم قبل تأكيد الطلب."
            : "يرجى إدخال رقم الهاتف قبل تأكيد الطلب.",
      );
      window.requestAnimationFrame(() => {
        document.getElementById(
          missing[0] === "name" ? "checkout-customer-name" : "checkout-customer-phone",
        )?.focus();
      });
      return;
    }
    setMissingFields([]);
    if (!fulfillmentType) {
      document.querySelector<HTMLSelectElement>(".checkout-choice-group select")?.focus();
      setMessage("يرجى اختيار طريقة استلام الطلب.");
      return;
    }
    if (fulfillmentType === "dinein" && !tableNumber.trim()) {
      setMessage("يرجى إدخال رقم الطاولة.");
      return;
    }
    if (fulfillmentType === "delivery" && !deliveryAddress.trim()) {
      document.querySelector<HTMLInputElement>(".cart-address-card input")?.focus();
      setMessage("يرجى إدخال عنوان التوصيل بالتفصيل.");
      return;
    }
    if (!initialData.cashEnabled && !initialData.cliqEnabled) {
      setMessage("طرق الدفع غير مفعّلة حالياً. يرجى التواصل مع المتجر.");
      return;
    }
    if (sending.current || busy) return;
    sending.current = true;
    setBusy(true);
    setMessage("");
    try {
      const requestKey = requestId || crypto.randomUUID();
      setRequestId(requestKey);
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantSlug,
          coupon,
          requestId: requestKey,
          pushSubscription,
          customerName: name,
          customerPhone: phone,
          notes,
          fulfillmentType,
          deliveryAddress,
          tableNumber,
          paymentMethod,
          total,
          items: cart.map((x) => ({
            selection: x.selection,
            note: x.note,
            productId: x.product._id,
            name: x.product.name,
            price: x.product.price,
            quantity: x.qty,
          })),
        }),
      });
      const d = await r.json();
      if (!r.ok) {
        if (r.status < 500) setRequestId("");
        throw Error(d.error || "تعذر تسجيل الطلب");
      }
      const lines = d.items
        .map(
          (x: any) =>
            x.name +
            " " +
            (x.choices || []).join("، ") +
            " " +
            (x.note || "") +
            " × " +
            x.quantity +
            " = " +
            (x.quantity * x.price).toFixed(3) +
            " د.أ",
        )
        .join("\n");
      const fulfillmentText =
        fulfillmentType === "delivery"
          ? "توصيل إلى العنوان: " + deliveryAddress
          : fulfillmentType === "dinein"
            ? "داخل المطعم - الطاولة " + tableNumber
            : "استلام من المتجر" +
              (initialData.storeAddress
                ? " - " + initialData.storeAddress
                : "");
      const paymentText =
        paymentMethod === "cliq"
          ? "CliQ - " +
            initialData.cliqName +
            " - " +
            initialData.cliqAlias +
            " - " +
            initialData.cliqBank
          : "كاش عند الاستلام";
      const text =
        "طلب " +
        restaurantName +
        " رقم " +
        d.orderNumber +
        "\nالاسم: " +
        name +
        "\nالهاتف: " +
        phone +
        "\nطريقة الاستلام: " +
        fulfillmentText +
        "\nطريقة الدفع: " +
        paymentText +
        "\n" +
        lines +
        "\nالإجمالي: " +
        d.total.toFixed(3) +
        " د.أ\nملاحظات: " +
        notes;
      setOrderNo(d.orderNumber);
      setWhatsappOrderUrl(
        whatsappPhone
          ? "https://wa.me/" +
              whatsappPhone +
              "?text=" +
              encodeURIComponent(text)
          : "",
      );
      setRequestId("");
      // Tracking redirects immediately, before effects can run.
      try {
        localStorage.removeItem(cartKey);
      } catch {}
      setCart([]);
      setCartOpen(false);
      if (d.trackingToken) {
        try {
          if (whatsappPhone)
            sessionStorage.setItem(
              "wa:" + d.trackingToken,
              "https://wa.me/" +
                whatsappPhone.replace(/\D/g, "") +
                "?text=" +
                encodeURIComponent(text),
            );
        } catch {}
        window.location.assign("/order/track/" + d.trackingToken);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  // A normal storefront load must never restore an old footer/category scroll position.
  useLayoutEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let second = 0;
    let third = 0;
    let settleTimer = 0;
    const reset = () => {
      const hash = window.location.hash;
      const isRealProductLink =
        hash.startsWith("#item-") &&
        initialData.products.some((product) => hash === "#item-" + product._id);
      // Only a real shared product link is allowed to keep a URL fragment.
      // All navigation/footer fragments are temporary UI actions, not page state.
      if (hash && !isRealProductLink) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
      if (isRealProductLink) return;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    reset();
    const firstFrame = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        third = requestAnimationFrame(reset);
      });
    });
    // Re-assert after initial document resources/layout settle; browsers can
    // otherwise apply fragment or scroll restoration after React hydration.
    if (document.readyState === "complete") {
      settleTimer = window.setTimeout(reset, 180);
    } else {
      window.addEventListener("load", reset, { once: true });
    }
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(second);
      cancelAnimationFrame(third);
      if (settleTimer) window.clearTimeout(settleTimer);
      window.removeEventListener("load", reset);
      window.removeEventListener("pageshow", onShow);
      history.scrollRestoration = previousRestoration;
    };
  }, [initialData.products]);

  return (
    <div
      data-reference-store="shared"
      data-release={process.env.NEXT_PUBLIC_MENU_RELEASE}
      data-storefront-version="reference-v4"
      className="app-page storefront-v2 mobile-store reference-v4"
      style={
        {
          "--nav-active": navActive,
          "--nav-text": navText,
          "--mobile-banner-height":
            Math.max(120, Math.min(420, initialData.bannerHeight || 230)) +
            "px",
          "--mobile-columns": initialData.productColumns === 1 ? 1 : 2,
          "--store-header-bg": initialData.headerBackground || "#171613",
          "--store-header-text": initialData.headerText || "#ffffff",
          "--store-bottom-nav-bg":
            initialData.bottomNavBackground ||
            initialData.headerBackground ||
            "#171613",
          "--store-primary": initialData.primaryColor || "#a67c45",
          "--store-accent": initialData.accentColor || "#e9bd58",
          "--store-page-bg": initialData.pageBackground || "#f7f5f0",
          "--store-card-bg": initialData.cardBackground || "#ffffff",
          "--store-text": initialData.textColor || "#29251d",
          "--store-button-bg": initialData.buttonBackground || "#171613",
          "--store-button-text": initialData.buttonText || "#f3d48e",
          "--banner-desktop-position":
            initialData.bannerDesktopPosition || "50% 45%",
          "--banner-mobile-position":
            initialData.bannerMobilePosition || "62% 50%",
          "--banner-shadow": String(
            Math.max(0, Math.min(90, Number(initialData.bannerShadow ?? 55))) /
              100,
          ),
          "--banner-text": initialData.bannerTextColor || "#ffffff",
          "--banner-accent": initialData.bannerAccentColor || "#f0c45f",
          "--category-bg": initialData.categoryBackground || "#ffffff",
          "--category-text": initialData.categoryText || "#716b61",
          "--category-active-bg":
            initialData.categoryActiveBackground || "#191814",
          "--category-active-text": initialData.categoryActiveText || "#f2d28b",
          "--category-tag-bg": initialData.categoryTagBackground || "#171613",
          "--category-tag-text": initialData.categoryTagText || "#f5d78f",
        } as React.CSSProperties
      }
    >
      <header id="store-top" className="app-header reference-header">
        <div className="app-header-inner">
          <div className="brand-lockup">
            {logoUrl && (
              <img
                src={logoUrl}
                alt={"شعار " + restaurantName}
                className="brand-logo"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
            <div>
              <strong>{restaurantName}</strong>
              <span>المنيو الإلكترونية</span>
            </div>
          </div>
          <button
            className="header-bag"
            aria-label="فتح السلة"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingCart size={25} />
            {count > 0 && <i>{count}</i>}
          </button>
          <button
            className="store-menu-trigger"
            aria-label="معلومات المتجر"
            aria-expanded={infoOpen}
            onClick={() => setInfoOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>
      <main className="menu-wrap">
        <Banner
          desktopImages={[
            initialData.bannerDesktopUrl || bannerUrl,
            ...(initialData.bannerDesktopSlides ?? initialData.bannerSlides ?? []),
          ]}
          mobileImages={[
            initialData.bannerMobileUrl || "",
            ...(initialData.bannerMobileSlides || []),
          ]}
          name={restaurantName}
          intervalSeconds={initialData.bannerIntervalSeconds || 5}
        >
          {initialData.bannerShadow > 0 && <div className="signature-hero-shade" />}
          <div className="signature-hero-content">
            {initialData.showIntro !== false && (
              <>
                <span className="signature-kicker">أهلاً وسهلاً بكم</span>

                {initialData.showBannerTitle !== false && <h1>{initialData.introTitle || restaurantName}</h1>}
                {initialData.showBannerDescription !== false && <p>{initialData.introDescription || "نكهات طازجة وتجربة طلب سهلة."}</p>}
              </>
            )}
            {initialData.showBannerButton !== false && <a href="#store-search" className="signature-hero-cta">
              اكتشف القائمة <ArrowLeft size={16} />
            </a>}
          </div>
          <div className="signature-hero-brand">
            {logoUrl && <img src={logoUrl} alt="" />}
            <span>{restaurantName}</span>
          </div>
        </Banner>
        <div className="search-box" id="store-search">
          <Search size={19} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج..."
            aria-label="البحث عن المنتجات"
            autoComplete="off"
            inputMode="search"
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <X size={16} />
            </button>
          )}
        </div>
        {search.trim() && (
          <div className="store-search-feedback" role="status" aria-live="polite">
            {visible.length ? <>وجدنا <strong>{visible.length}</strong> نتيجة لبحثك</> : "ما لقينا نتيجة مطابقة تماماً — جرّب كلمة أقصر أو مختلفة"}
          </div>
        )}
        {initialData.menuImageEnabled !== false && initialData.menuImageVersion && (
          <button type="button" className="store-menu-image-button" onClick={() => setMenuImageOpen(true)} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:9,width:"100%",margin:"12px 0",padding:"13px 18px",border:0,borderRadius:14,background:initialData.menuButtonBackground || initialData.buttonBackground,color:initialData.menuButtonText || initialData.buttonText,fontSize:16,fontWeight:700,cursor:"pointer"}}>
            <Utensils size={19} aria-hidden="true" /> القائمة
          </button>
        )}
        {menuImageOpen && initialData.menuImageVersion && createPortal(
          <div onClick={() => setMenuImageOpen(false)} style={{position:"fixed",inset:0,zIndex:10000,background:"rgba(0,0,0,.78)",display:"flex",alignItems:"center",justifyContent:"center",padding:"max(18px, env(safe-area-inset-top)) 16px max(18px, env(safe-area-inset-bottom))"}}>
            <section role="dialog" aria-modal="true" aria-label="صورة القائمة" onClick={e=>e.stopPropagation()} style={{position:"relative",width:"min(100%, 760px)",maxHeight:"100%",overflow:"auto",borderRadius:16,background:initialData.cardBackground,padding:10}}>
              <button ref={menuCloseRef} type="button" aria-label="إغلاق القائمة" onClick={() => setMenuImageOpen(false)} style={{position:"absolute",top:12,insetInlineEnd:12,zIndex:1,width:42,height:42,border:0,borderRadius:"50%",background:"rgba(0,0,0,.78)",color:"#fff",display:"grid",placeItems:"center",cursor:"pointer"}}><X size={24}/></button>
              <img src={"/api/store/menu-image?slug="+encodeURIComponent(tenantSlug)+"&v="+encodeURIComponent(initialData.menuImageVersion)} alt="قائمة المتجر" style={{display:"block",width:"100%",height:"auto",maxHeight:"80vh",objectFit:"contain",borderRadius:10}} />
            </section>
          </div>, document.body
        )}
        <div
          className={
            "category-browser " +
            (modern && initialData.stickyCategories
              ? "mobile-sticky-categories"
              : "")
          }
          id="store-categories"
        >
          <div className="category-browser-heading">
            <div>
              <span className="signature-kicker-dark">تصفّح حسب رغبتك</span>
              <strong>الأقسام</strong>
            </div>
            <span>{Math.max(0, cats.length - 1)} أقسام</span>
          </div>
          <nav className="category-rail" aria-label="تصنيفات الطعام">
            {cats.map((c) => {
              const categoryImage =
                c === "الكل"
                  ? undefined
                  : initialData.categoryImages?.[c] ||
                    products.find((p) => p.category === c && p.imageUrl)
                      ?.imageUrl;
              return (
                <button
                  key={c}
                  className={
                    "category-chip " +
                    (c === "الكل" ? "category-chip-first " : "") +
                    (cat === c ? "selected" : "")
                  }
                  aria-pressed={cat === c}
                  onClick={() => chooseCategory(c)}
                >
                  {c === "الكل" ? <LayoutGrid size={25}/> : !categoryImage ? <Utensils size={24}/> : (
                    <img src={categoryImage} alt="" loading="lazy" />
                  )}
                  <span>{c}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div className="section-heading">
          <div>
            <span className="eyebrow">مختارة لكم</span>
            <h2>{cat === "الكل" ? "🔥 الأكثر طلباً" : cat}</h2>
          </div>
          <button
            className="show-menu"
            onClick={() => {
              chooseCategory("الكل");
              setSearch("");
              document.querySelector(".food-grid")?.scrollIntoView();
            }}
          >
            عرض الكل <ArrowLeft size={18} />
          </button>
        </div>
        <section className={"food-grid reference-grid layout-"+(initialData.productLayout || "grid")}>
          {visible.length ? (
            visible.map((p) => (
              <article
                className="food-card reference-card"
                key={p._id}
                role="button"
                tabIndex={0}
                aria-label={"عرض تفاصيل " + p.name}
                onClick={() => openProduct(p)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openProduct(p);
                  }
                }}
              >
                <div className="food-photo">
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      loading="lazy"
                      decoding="async"
                      style={{
                        objectFit: "cover",
                        objectPosition: p.imagePosition || "50% 50%",
                      }}
                    />
                  ) : (
                    <div className="food-placeholder">
                      <Utensils size={28} />
                      <span>{restaurantName}</span>
                    </div>
                  )}

                  <span className="food-tag">{p.category}</span>
                </div>
                <div className="food-info">
                  <h3>{p.name}</h3>
                  <p>
                    {p.description || "منتج مميز من " + restaurantName + "."}
                  </p>
                  <div className="food-bottom">
                    <div className="food-price">
                      <strong>
                        {Number(p.price)
                          .toFixed(3)
                          .replace(/(\.\d\d)0$/, "$1")}
                      </strong>
                      <small>د.أ</small>
                    </div>
                    <button
                      className={
                        "add-button " +
                        (addedProductId === p._id ? "just-added " : "") +
                        (cart.some((x) => x.product._id === p._id)
                          ? "is-added"
                          : "")
                      }
                      aria-label={
                        available(p) ? "أضف للسلة · " + p.name : "غير متوفر"
                      }
                      disabled={!available(p)}
                      onClick={(e) => {
                        e.stopPropagation();
                        p.groups?.length || p.allergens
                          ? openProduct(p)
                          : add(p, [], "", e.currentTarget);
                      }}
                    >
                      {!available(p) ? <span>غير متوفر</span> : addedProductId === p._id ? <Check size={20} /> : <Plus size={21} strokeWidth={2.5} />}
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-menu">
              <div className="empty-icon">
                <Utensils />
              </div>
              <h3>{search ? "ما لقينا هالصنف" : "قائمتنا قيد التجهيز"}</h3>
              <p>
                {search
                  ? "جرّب كلمة بحث ثانية أو اختار تصنيف مختلف."
                  : "قريباً ستظهر المنتجات هنا. تابعونا!"}
              </p>
            </div>
          )}
        </section>
        {mapHref && initialData.showMap && (
          <a
            className="store-map-card"
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="map-pin">⌖</span>
            <span>
              <b>{initialData.mapLabel || "موقع المتجر"}</b>
              <small>
                {initialData.address || "افتح الاتجاهات على الخريطة"}
              </small>
            </span>
            <strong>فتح الخريطة ←</strong>
          </a>
        )}
        <footer className="menu-footer" id="store-info">
          <div className="menu-footer-brand" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 12 }}>
            {logoUrl && (
              <img
                src={logoUrl}
                alt={restaurantName}
                style={{ width: 88, height: 88, objectFit: "cover", display: "block", margin: "0 auto" }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
            <div className="menu-footer-copy" style={{ textAlign: "center", alignItems: "center" }}>
              <strong>{restaurantName}</strong>
              <span style={{ whiteSpace: "pre-line" }}>
                {initialData.footerText ||
                  initialData.description ||
                  "أهلاً وسهلاً فيكم دائماً"}
              </span>
            </div>
          </div>
          {(Object.entries(socialLinks).some(([_, url]) => !!url) ||
            !!initialData.website) && (
            <div className="menu-social">
              {Object.entries(socialLinks).some(([_, url]) => !!url) && (
                <>
                  <span>{socialMessage || "تابعونا على صفحاتنا"}</span>
                  <div className="menu-social-icons">
                    {Object.entries(socialLinks)
                      .filter(([_, url]) => !!url)
                      .map(([platform, url]) => {
                        const Icon = socialIconMap[platform];
                        return Icon ? (
                          <a
                            key={platform}
                            className={"social-link social-" + platform}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={socialLabelMap[platform] || platform}
                            title={socialLabelMap[platform] || platform}
                          >
                            <Icon size={21} strokeWidth={2.3} />
                            <small>
                              {socialLabelMap[platform] || platform}
                            </small>
                          </a>
                        ) : null;
                      })}
                  </div>
                </>
              )}
              {initialData.website && (
                <a
                  className="store-website-link"
                  href={
                    /^https?:\/\//i.test(initialData.website)
                      ? initialData.website
                      : "https://" + initialData.website
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe size={16} /> الموقع الإلكتروني
                </a>
              )}
            </div>
          )}
          <a className="menu-footer-phone" href={"tel:" + contact}>
            {contact}
          </a>
        </footer>
      </main>
      {modern && initialData.showBottomNav !== false && !selectedProduct && (
        <nav
          className={
            "store-bottom-nav menu-tabs " +
            (mapHref && initialData.showMap ? "nav-has-location" : "")
          }
          aria-label="التنقل الرئيسي"
        >
          <a
            aria-current={cartOpen ? undefined : "page"}
            href="#store-top"
            onClick={(event) => {
              event.preventDefault();
              showHome();
            }}
          >
            <House size={19} strokeWidth={1.8} />
            <span>الرئيسية</span>
          </a>
          <a href="#store-categories" onClick={(event) => { event.preventDefault(); setCartOpen(false); setInfoOpen(false); setSelectedProduct(null); window.requestAnimationFrame(() => document.getElementById("store-categories")?.scrollIntoView({ behavior: "smooth", block: "start" })); }}>
            <LayoutGrid size={19} strokeWidth={1.8} />
            <span>الأقسام</span>
          </a>
          <button aria-current={cartOpen ? "page" : undefined}
            onClick={() => {
              if (cartOpen) return showHome();
              setInfoOpen(false);
              setSelectedProduct(null);
              setCartOpen(true);
            }}
          >
            <span className="nav-cart-icon">
              <ShoppingCart size={19} strokeWidth={1.8} />
              {count > 0 && <i>{count}</i>}
            </span>
            <span>السلة</span>
          </button>
          {mapHref && initialData.showMap ? (
            <a href={mapHref} target="_blank" rel="noopener noreferrer" onClick={() => { setCartOpen(false); setInfoOpen(false); }}>
              <MapPin size={19} strokeWidth={1.8} />
              <span>الموقع</span>
            </a>
          ) : (
            <a href="#store-info" onClick={(event) => { event.preventDefault(); setCartOpen(false); setInfoOpen(false); document.getElementById("store-info")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
              <MapPin size={19} strokeWidth={1.8} />
              <span>الموقع</span>
            </a>
          )}
          <button onClick={()=>{setCartOpen(false);setInfoOpen(true)}}><MoreHorizontal/><span>المزيد</span></button>
        </nav>
      )}
      {infoOpen && (
        <div
          className="store-drawer-backdrop"
          role="presentation"
          onClick={() => setInfoOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setInfoOpen(false);
          }}
        >
          <aside
            className="store-info-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-drawer-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="store-drawer-header">
              <div className="store-drawer-brand-mark">
                {logoUrl ? (
                  <img src={logoUrl} alt="" />
                ) : (
                  <ShoppingBag size={27} strokeWidth={1.8} />
                )}
              </div>
              <div className="store-drawer-brand-copy">
                <small>أهلاً بك في</small>
                <h3 id="store-drawer-title">{restaurantName}</h3>
                {initialData.description && <p style={{ whiteSpace: "pre-line" }}>{initialData.description}</p>}
              </div>
              <button
                className="store-drawer-close"
                onClick={() => setInfoOpen(false)}
                aria-label="إغلاق القائمة"
              >
                <X size={19} />
              </button>
            </div>
            <p className="store-drawer-caption">روابط المتجر والخدمات</p>
            <div className="store-drawer-links">
              {mapHref && initialData.showMap && (
                <a href={mapHref} target="_blank" rel="noopener noreferrer" onClick={() => setInfoOpen(false)}>
                  <span className="store-drawer-link-icon"><MapPin size={19} /></span>
                  <span>{initialData.mapLabel || "موقع المتجر"}</span>
                  <ChevronLeft size={17} className="store-drawer-chevron" />
                </a>
              )}
              {contact && (
                <a href={"tel:" + contact} onClick={() => setInfoOpen(false)}>
                  <span className="store-drawer-link-icon"><Phone size={19} /></span>
                  <span>اتصل بنا</span>
                  <ChevronLeft size={17} className="store-drawer-chevron" />
                </a>
              )}
              {whatsappPhone && (
                <a href={"https://wa.me/" + whatsappPhone} target="_blank" rel="noopener noreferrer" onClick={() => setInfoOpen(false)}>
                  <span className="store-drawer-link-icon"><Phone size={19} /></span>
                  <span>تواصل عبر واتساب</span>
                  <ChevronLeft size={17} className="store-drawer-chevron" />
                </a>
              )}
              {initialData.website && (
                <a href={initialData.website} target="_blank" rel="noopener noreferrer" onClick={() => setInfoOpen(false)}>
                  <span className="store-drawer-link-icon"><Globe size={19} /></span>
                  <span>الموقع الإلكتروني</span>
                  <ChevronLeft size={17} className="store-drawer-chevron" />
                </a>
              )}
              <a href="#store-info" onClick={() => { setInfoOpen(false); document.getElementById("store-info")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                <span className="store-drawer-link-icon"><Info size={19} /></span>
                <span>معلومات المتجر</span>
                <ChevronLeft size={17} className="store-drawer-chevron" />
              </a>
            </div>
            <div className="store-drawer-footer">
              <span className="store-drawer-footer-dot" />
              تجربة تسوّق سهلة ومباشرة
            </div>
          </aside>
        </div>
      )}
      <button
        className={
          "cart-dock " +
          (modern && initialData.showBottomNav ? "mobile-cart-dock" : "")
        }
        onClick={() => setCartOpen(true)}
      >
        <span className="cart-dock-icon">
          <ShoppingBag size={21} />
          <i>{count}</i>
        </span>
        <span className="cart-dock-copy">
          <b>{count ? "سلتك جاهزة" : "ابدأ طلبك"}</b>
          <small>
            {count
              ? "راجع طلبك وأرسله للمطعم"
              : "أضف الأصناف المفضلة إلى السلة"}
          </small>
        </span>
        <strong>
          {total.toFixed(3)} <small>د.أ</small>
        </strong>
        <span className="cart-dock-arrow">
          <ChevronLeft />
        </span>
      </button>
      {selectedProduct && (
        <div
          className="product-detail-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <section
            className="product-detail-sheet reference-detail"
            role="dialog"
            aria-modal="true"
            aria-label={"تفاصيل " + selectedProduct.name}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="product-detail-close"
              aria-label="إغلاق"
              onClick={() => setSelectedProduct(null)}
            >
              <ArrowLeft size={22} />
            </button>

            <div className="item-tools">
              <button
                aria-label="مشاركة"
                onClick={() => shareItem(selectedProduct)}
              >
                <Share2 size={20} />
              </button>
              <span role="status">{shareMsg}</span>
            </div>
            <div className="product-detail-photo">
              {selectedProduct.imageUrl ? (
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  style={{
                    objectFit: "contain",
                    objectPosition: selectedProduct.imagePosition || "50% 50%",
                  }}
                />
              ) : (
                <div className="food-placeholder">
                  <Utensils size={34} />
                  <span>{restaurantName}</span>
                </div>
              )}
            </div>
            <div className="product-detail-content">
              <span className="product-detail-category">
                {selectedProduct.category}
              </span>
              <h2>{selectedProduct.name}</h2>
              {ratings && ratings.count>0 && <div className="score-row" aria-label="تقييم المتجر">
                {[1,2,3,4,5].map(i=><Star key={i} size={19} color="#eca315" fill={i<=Math.round(ratings.average)?"#eca315":"none"}/>)}
                <b>{ratings.average.toFixed(1)}</b> ({ratings.count} تقييم للمتجر)
              </div>}
              <div className="product-detail-bottom">
                <div className="food-price">
                  <strong>
                    {Number(selectedProduct.price)
                      .toFixed(3)
                      .replace(/(\.\d\d)0$/, "$1")}
                  </strong>
                  <small>د.أ</small>
                </div>
              </div>
              <p>{selectedProduct.description || selectedProduct.category || restaurantName}</p>
              <Options
                qty={detailQty}
                controls={
                  <div className="product-detail-actions">
                    <div className="quantity-control">
                      <button
                        aria-label="تقليل الكمية"
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                      >
                        <Minus size={15} />
                      </button>
                      <b>{detailQty}</b>
                      <button
                        aria-label="زيادة الكمية"
                        onClick={() => setDetailQty((q) => Math.min(50, q + 1))}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                }
                key={selectedProduct._id}
                p={selectedProduct}
                add={(s, n) => {
                  add(selectedProduct,s,n,document.querySelector<HTMLElement>(".item-buy .add-button")??undefined,detailQty);
                  setSelectedProduct(null);
                }}
              />
            </div>
            <div className="product-information">
              <div className="item-tabs">
                <button aria-pressed={!showScores} onClick={()=>setShowScores(false)}>التفاصيل</button>
                {ratings && <button aria-pressed={showScores} onClick={()=>setShowScores(true)}>تقييمات المتجر ({ratings.count})</button>}
              </div>
              {showScores && ratings ? <p>{ratings.count ? ratings.average.toFixed(1)+" من 5 بناءً على تقييمات الطلبات المكتملة" : "لا توجد تقييمات بعد"}</p> : (
                <section>
                  <b>{selectedProduct.category}</b>
                  {selectedProduct.description && <p>{selectedProduct.description}</p>}
                  {selectedProduct.ingredients && <p>المكونات · {selectedProduct.ingredients}</p>}
                  {selectedProduct.allergens && <strong>مسببات الحساسية · {selectedProduct.allergens}</strong>}
                </section>
              )}
              <div className="service-icons">
                <span><ChefHat/>مذاق مميز</span>
                {initialData.deliveryEnabled && <span><Bike/>توصيل</span>}
                <span><ShieldCheck/>جودة عالية</span>
              </div>
              {mapHref && initialData.showMap && (
                <section>
                  <h3><MapPin size={18} /> موقعنا</h3>
                  <p>{initialData.address || initialData.mapLabel || restaurantName}</p>
                  <a className="detail-map" href={mapHref} target="_blank" rel="noopener noreferrer">
                    عرض على الخريطة
                  </a>
                </section>
              )}
            </div>
          </section>
        </div>
      )}
      {cartOpen && (
        <div className="cart-overlay" onTouchMove={(e) => { if (e.target === e.currentTarget) e.preventDefault(); }} onClick={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}>
          <section className={"cart-sheet reference-cart " + (cart.length ? "" : "cart-empty-state")} role="dialog" aria-label="سلة المشتريات" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="sheet-title">
              <div>
                <span className="eyebrow">طلبك من {restaurantName}</span>
                <h2><ShoppingCart size={23}/> سلة المشتريات</h2>
              </div>
              <button
                className="icon-button"
                aria-label="إغلاق السلة"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>
            </div>
            <div className="cart-scroll-content">
            <div className="cart-lines">
              {cart.length ? cart.map((x) => (
                <div className="cart-line" key={x.key}>
                  <div className="cart-line-photo">
                    {x.product.imageUrl ? <img src={x.product.imageUrl} alt={x.product.name} /> : <Utensils size={20} />}
                  </div>
                  <div className="cart-line-copy">
                    <b>{x.product.name}</b>
                    <small>
                      {x.choices.join("، ")} {x.note}
                    </small>
                  </div>
                  <span className="line-sum">{(x.product.price * x.qty).toFixed(3).replace(/(\.\d\d)0$/, "$1")} د.أ</span>
                  <div className="quantity-control">
                    <button
                      aria-label="تقليل الكمية أو حذف الصنف"
                      onClick={() => change(x.key, -1)}
                    >
                      <Minus size={15} />
                    </button>
                    <b>{x.qty}</b>
                    <button onClick={() => change(x.key, 1)} aria-label={"زيادة كمية " + x.product.name}>
                      <Plus size={15} />
                    </button>
                  </div>
                  <button className="cart-line-remove" aria-label={"حذف " + x.product.name} onClick={() => change(x.key, -x.qty)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              )) : (
                <div className="cart-empty-note">
                  <ShoppingBag size={34} />
                  <h3>سلتك فارغة حالياً</h3>
                  <p>تصفّح الأصناف وأضف ما تشتهيه إلى طلبك.</p>
                  <button onClick={() => setCartOpen(false)}>تصفح المنتجات</button>
                </div>
              )}
            </div>
            {cart.length > 0 && <>
            <div className="cart-coupon-entry">
              <label className="coupon-input" htmlFor="cart-coupon-code">
                <span>عندك كوبون خصم؟</span>
                <input id="cart-coupon-code" className="field" value={coupon} placeholder="اكتب رمز الكوبون هنا"
                  autoComplete="off" onChange={e=>Coupon(e.target.value.toUpperCase().replace(/\s+/g,""))}/>
                <small>أدخل رمز الكوبون إن وجد، وسيظهر الخصم في ملخص الطلب بعد التحقق.</small>
              </label>
            </div>
            <div className="checkout-fields">
              <label>
                الاسم
                <input
                  id="checkout-customer-name"
                  value={name}
                  required
                  aria-invalid={missingFields.includes("name")}
                  aria-describedby={missingFields.includes("name") ? "checkout-details-error" : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (e.target.value.trim()) setMissingFields((prev) => prev.filter((field) => field !== "name"));
                  }}
                  placeholder="اكتب اسمك"
                  autoComplete="name"
                />
              </label>
              <label>
                رقم الهاتف
                <input
                  id="checkout-customer-phone"
                  value={phone}
                  required
                  aria-invalid={missingFields.includes("phone")}
                  aria-describedby={missingFields.includes("phone") ? "checkout-details-error" : undefined}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (e.target.value.trim()) setMissingFields((prev) => prev.filter((field) => field !== "phone"));
                  }}
                  placeholder="07XXXXXXXX"
                  inputMode="tel"
                  autoComplete="tel"
                />
              </label>
              <div className="checkout-choice-group">
                <b>طريقة استلام الطلب</b>
                {[
                  initialData.deliveryEnabled,
                  initialData.pickupEnabled,
                  initialData.dineInEnabled,
                ].filter(Boolean).length > 1 || initialData.deliveryEnabled ? (
                  <select
                    className="field"
                    value={fulfillmentType}
                    onChange={(e) =>
                      setFulfillmentType(
                        e.target.value as "delivery" | "pickup" | "dinein" | "",
                      )
                    }
                  >
                    <option value="" disabled>اختر طريقة الاستلام</option>
                    <option value="delivery" disabled={!initialData.deliveryEnabled}>توصيل إلى موقعي</option>
                    <option
                      value="pickup"
                      disabled={!initialData.pickupEnabled}
                    >
                      استلام من المتجر / المطعم
                    </option>
                    <option
                      value="dinein"
                      disabled={!initialData.dineInEnabled}
                    >
                      داخل المطعم (رقم الطاولة)
                    </option>
                  </select>
                ) : (
                  <div className="checkout-choice-static">
                    {initialData.deliveryEnabled
                      ? "توصيل إلى موقعي"
                      : initialData.pickupEnabled
                        ? "استلام من المتجر / المطعم"
                        : "داخل المطعم"}
                  </div>
                )}
                {fulfillmentType === "delivery" ? (
                  <div className="cart-address-card">
                    <div className="cart-address-heading">
                      <MapPin size={20} />
                      <span><b>عنوان التوصيل بالتفصيل</b><small>المنطقة، الشارع، اسم البناية</small></span>
                    </div>
                    <input className="field delivery-street" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="المنطقة، الشارع، اسم البناية" aria-label="عنوان التوصيل بالتفصيل" autoComplete="street-address" />
                  </div>
                ) : fulfillmentType === "dinein" ? (
                  <label>
                    رقم الطاولة
                    <input
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="مثلاً 5"
                      required
                    />
                  </label>
                ) : (
                  fulfillmentType && <div className="checkout-info-note">
                    الاستلام من موقع المتجر
                    {initialData.storeAddress
                      ? " — " + initialData.storeAddress
                      : ""}
                    .
                  </div>
                )}
              </div>
              <div className="checkout-choice-group">
                <b>طريقة الدفع</b>
                {initialData.cashEnabled && initialData.cliqEnabled ? (
                  <select
                    className="field"
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as "cash" | "cliq")
                    }
                  >
                    <option value="cash">كاش</option>
                    <option value="cliq">CliQ</option>
                  </select>
                ) : (
                  <div className="checkout-choice-static">
                    {initialData.cliqEnabled
                      ? "الدفع عبر CliQ"
                      : "الدفع نقداً (كاش)"}
                  </div>
                )}
                {paymentMethod === "cliq" && initialData.cliqEnabled && (
                  <div className="checkout-cliq-card">
                    <b>معلومات الدفع عبر CliQ</b>
                    <div>اسم صاحب الحساب: {initialData.cliqName || "—"}</div>
                    <div>
                      معرّف CliQ / الرقم:{" "}
                      <strong dir="ltr">{initialData.cliqAlias}</strong>
                    </div>
                    {initialData.cliqBank && (
                      <div>البنك / المحفظة: {initialData.cliqBank}</div>
                    )}
                    {initialData.cliqInstructions && (
                      <p>{initialData.cliqInstructions}</p>
                    )}
                    <small>
                      حوّل المبلغ إلى بيانات الحساب أعلاه، ثم أرسل الطلب. سيتم
                      تأكيد الدفع من المتجر.
                    </small>
                  </div>
                )}
              </div>
              <label>
                ملاحظات إضافية <small>(اختياري)</small>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي تفاصيل بتحب نعرفها؟"
                />
              </label>
            </div>

            {initialData.orderingPaused && (
              <p className="error-message">
                المتجر متوقف مؤقتاً عن استقبال الطلبات حالياً.
              </p>
            )}
            <button
              type="button"
              className="cat"
              style={{ width: "100%", marginBottom: 10 }}
              onClick={enableOrderNotifications}
              disabled={pushBusy || !!pushSubscription}
            >
              {pushBusy
                ? "جارٍ تفعيل الإشعارات..."
                : pushSubscription
                  ? "الإشعارات مفعّلة ✓"
                  : "🔔 فعّل إشعارات حالة الطلب"}
            </button>
            {pushMessage && (
              <p className="secure-note" role="status">
                {pushMessage}
              </p>
            )}
            </>}
            </div>
            {cart.length > 0 && <div className="cart-actions-footer">
            {message && <p id="checkout-details-error" className="error-message" role="alert" aria-live="assertive">{message}</p>}
            {cart.length>0 && (
            <div className="bill" aria-live="polite">
              <div>المجموع الفرعي <b>{(preview?.subtotal??total).toFixed(3).replace(/(\.\d\d)0$/, "$1")} د.أ</b></div>
              <div>خصم (إن وجد) <b>{quoteKey&&!preview ? "جارٍ التحقق…" : (preview?.discount??0).toFixed(3).replace(/(\.\d\d)0$/, "$1")+" د.أ"}</b></div>
              {preview?.error && <p role="alert">{preview.error}</p>}
              <div className="bill-total">الإجمالي <b>{(preview?.total??total).toFixed(3).replace(/(\.\d\d)0$/, "$1")} د.أ</b></div>
            </div>
            )}
            <button
              className="checkout-button" type="button" aria-busy={busy}
              disabled={!cart.length || busy || initialData.orderingPaused}
              onClick={checkout}
            >
              {busy ? (
                "جارٍ تجهيز طلبك..."
              ) : (
                <>
                  {"تأكيد الطلب"} <Check size={18} />
                </>
              )}
            </button>
            <p className="secure-note">
              {whatsappPhone
                ? "سيتم إنشاء رقم طلب وإرسال تفاصيله إلى المطعم عبر واتساب."
                : "سيتم تسجيل طلبك وإظهاره للمطعم مباشرة في لوحة الطلبات."}
            </p>
            </div>}
          </section>
        </div>
      )}
      {orderNo && (
        <div className="success-overlay">
          <section className="success-card">
            <div className="success-icon">
              <CheckCircle2 size={34} />
            </div>
            <span className="eyebrow">تم تسجيل طلبك</span>
            <h2>يسعدنا اختيارك {restaurantName}</h2>
            <p>رقم طلبك</p>
            <strong className="order-number">{orderNo}</strong>
            <p className="success-hint">
              {whatsappOrderUrl
                ? "تم تسجيل طلبك لدى المتجر. رقم الطلب محفوظ أمامك؛ اضغط لإرسال تفاصيله عبر واتساب."
                : "تم تسجيل طلبك وإرساله إلى المتجر بنجاح."}
            </p>
            {whatsappOrderUrl && (
              <a
                className="success-whatsapp-button"
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                إرسال التفاصيل عبر واتساب <ArrowRight size={17} />
              </a>
            )}
            <button
              onClick={() => {
                setOrderNo("");
                setWhatsappOrderUrl("");
              }}
            >
              تمام، شكراً
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
