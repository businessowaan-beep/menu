"use client";
import { useEffect, useState } from "react";

type Store = {
  restaurantName: string;
  primaryColor: string;
  logoUrl: string;
  contactPhone: string;
  whatsappPhone: string;
  address: string;
};

async function loadImage(src: string) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  return image;
}

async function renderCard(qr: string, url: string, s: Store) {
  const canvas = document.createElement("canvas");
  canvas.width = 1500;
  canvas.height = 2100;
  const ctx = canvas.getContext("2d")!;
  const base = s.primaryColor || "#830d21";
  const code = await loadImage(qr);
  const logo = s.logoUrl ? await loadImage(s.logoUrl).catch(() => null) : null;
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function line(
    value: string,
    y: number,
    size: number,
    bold = true,
    rtl = true,
  ) {
    ctx.fillStyle = "#241e1a";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.font = (bold ? "bold " : "") + size + "px Arial, sans-serif";
    ctx.fillText(value, 750, y, 1260);
  }
  box(0, 0, 1500, 2100, 0, base);
  box(28, 28, 1444, 2044, 54, "#fffaf2");
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(28, 28, 1444, 2044, 54);
  ctx.clip();
  ctx.globalAlpha = 0.12;
  for (const [x, y] of [
    [0, 0],
    [1500, 2100],
  ])
    for (let r = 200; r < 1060; r += 80) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.lineWidth = 20;
      ctx.strokeStyle = base;
      ctx.stroke();
    }
  ctx.restore();
  if (s.logoUrl) {
    box(584,49,332,332,76,"#ee972f");
    box(594,59,312,312,67,"#fff");
  }
  if (logo) {
    const scale = Math.min(296 / logo.width, 296 / logo.height);
    const w = logo.width * scale,
      h = logo.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(602,67,296,296,58);
    ctx.clip();
    ctx.drawImage(logo, 750 - w / 2, 215 - h / 2, w, h);
    ctx.restore();
  } else if (!s.logoUrl) {
    box(630, 186, 240, 16, 8, base);
  }
  line(s.restaurantName, 478, 86);
  line("امسح الرمز لتصفّح القائمة", 566, 62, false);
  box(228, 646, 1044, 1044, 68, base);
  box(239, 657, 1022, 1022, 60, "#fff");
  ctx.drawImage(code, 300, 718, 900, 900);
  line(url.replace("https://", ""), 1780, 48, false, false);
  line(s.contactPhone || s.whatsappPhone || "", 1900, 72, true, false);
  line(s.address || "", 1994, 49, false);
  return { src: canvas.toDataURL("image/png"), external: !!s.logoUrl && !logo };
}

export function PrintCard({
  qr,
  url,
  store,
}: {
  qr: string;
  url: string;
  store: Store;
}) {
  const [card, set] = useState<{ src: string; external: boolean }>();
  const [width, size] = useState(100);
  const [error, warn] = useState("");
  useEffect(() => {
    let live = true;
    set(undefined);
    renderCard(qr, url, store)
      .then((result) => {
        if (live) set(result);
      })
      .catch(() => {
        if (live) warn("تعذّر تجهيز البطاقة");
      });
    return () => {
      live = false;
    };
  }, [qr, url, store]);
  function print() {
    if (!card) return;
    const w = window.open("", "_blank");
    if (!w) {
      warn("اسمح بالنوافذ المنبثقة للطباعة");
      return;
    }
    const d = w.document;
    d.title = store.restaurantName + " QR";
    const style = d.createElement("style");
    style.textContent =
      "@page{margin:0;size:auto}body{margin:0;display:grid;place-items:center;height:100vh}figure{position:relative;margin:0;width:" +
      width +
      "mm;max-width:100vw}img{width:100%;display:block}";
    d.head.append(style);
    const figure = d.createElement("figure"),
      image = d.createElement("img");
    image.src = card.src;
    figure.append(image);
    d.body.append(figure);
    if (card.external) {
      const logo = d.createElement("img");
      logo.src = store.logoUrl;
      logo.style.cssText =
        "position:absolute;top:3.19%;left:40.13%;width:19.74%;height:14.1%;object-fit:contain;background:white;border-radius:20%";
      figure.append(logo);
    }
    Promise.allSettled(Array.from(d.images).map((img) => img.decode())).then(
      () => w.print(),
    );
  }
  return (
    <div>
      {card && (
        <>
          <div
            style={{
              position: "relative",
              width: "min(100%,320px)",
              margin: "15px auto",
            }}
          >
            <img
              src={card.src}
              alt="بطاقة قائمة المتجر"
              style={{ width: "100%", display: "block" }}
            />
            {card.external && (
              <img
                src={store.logoUrl}
                alt=""
                style={{
                  position: "absolute",
                  top: "3.19%",
                  left: "40.13%",
                  width: "19.74%",
                  height: "14.1%",
                  objectFit: "contain",
                  background: "white",borderRadius:"20%",
                }}
              />
            )}
          </div>
          <label>
            مقاس الطباعة
            <select
              className="field"
              value={width}
              onChange={(e) => size(Number(e.target.value))}
            >
              <option value={100}>طاولة · 10 × 14 سم</option>
              <option value={150}>ستاند · 15 × 21 سم</option>
              <option value={200}>ورقة A4 · 20 × 28 سم</option>
            </select>
          </label>
          <button type="button" className="primary" onClick={print}>
            طباعة البطاقة / حفظ PDF
          </button>
          {!card.external ? (
            <a className="cat" download="menu-card.png" href={card.src}>
              تحميل البطاقة PNG
            </a>
          ) : (
            <p>
              تعذّر دمج الشعار الخارجي في PNG. استخدم الطباعة أو حفظ PDF وتحقق من
              الشعار في المعاينة.
            </p>
          )}
          <p className="admin-muted">
            للحفاظ على المقاس اختر طباعة بنسبة 100٪ وورقة تتّسع للبطاقة.
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <h3>الرمز فقط</h3>
    </div>
  );
}
