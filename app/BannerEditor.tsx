"use client";
import { useState } from "react";
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.8);
  } finally {
    bitmap.close();
  }
}
export function BannerEditor({
  images,
  change,
  title = "صور البانر",
}: {
  images: string[];
  change: (list: string[]) => void;
  title?: string;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  function update(list: string[]) {
    if (
      list.join("").length > 3000000 ||
      list.some((x) => x.length > 1500000)
    ) {
      setError("حجم الصور كبير. استخدم روابط HTTPS أو صوراً أصغر.");
      return;
    }
    setError("");
    change(list);
  }
  return (
    <fieldset disabled={busy} style={{ minWidth: 0, border: 0, padding: 0 }}>
      <legend>{title}</legend>
      <p className="admin-muted">
        عند إضافة أكثر من صورة، تتبدّل تلقائياً حسب المدة التي تحددها أدناه. احفظ
        الإعدادات بعد التعديل.
      </p>
      {images.map((url, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            gap: 6,
            alignItems: "center",
            marginBlock: 10,
            flexWrap: "wrap",
          }}
        >
          {url && (
            <img
              alt={"صورة " + (i + 1)}
              src={url}
              style={{
                width: 80,
                height: 52,
                borderRadius: 10,
                objectFit: "cover",
              }}
            />
          )}
          <input
            type="url"
            className="field"
            aria-label={"رابط البانر " + (i + 1)}
            style={{ flex: "1 1 145px", minWidth: 0 }}
            placeholder={url.startsWith("data:") ? "صورة مرفوعة" : "https://"}
            value={url.startsWith("data:") ? "" : url}
            onChange={(e) =>
              update(
                images.map((x, j) => (i === j ? e.target.value.trim() : x)),
              )
            }
          />
          {i > 0 && (
            <button
              type="button"
              className="cat"
              onClick={() => {
                const list = images.slice();
                list.splice(i, 1);
                list.splice(i - 1, 0, url);
                update(list);
              }}
            >
              تقديم
            </button>
          )}
          <button
            type="button"
            className="cat"
            onClick={() => update(images.filter((_, j) => j !== i))}
          >
            إزالة
          </button>
        </div>
      ))}
      <button
        type="button"
        className="cat"
        onClick={() => update([...images, ""])}
      >
        + إضافة رابط صورة
      </button>
      <label className="cat">
        {busy ? "جارٍ تجهيز الصور…" : "رفع صور من الجهاز"}
        <input
          hidden
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={async (e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            setBusy(true);
            try {
              const list = images.filter(Boolean);
              for (const file of files) {
                list.push(await compress(file));
                if (list.join("").length > 3000000) break;
              }
              update(list);
            } catch {
              setError("تعذر قراءة الصورة. جرّب صورة أخرى.");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </fieldset>
  );
}
