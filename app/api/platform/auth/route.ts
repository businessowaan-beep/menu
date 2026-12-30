import {limited} from "@/lib/throttle";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword, platformCookie, PLATFORM_COOKIE } from "@/lib/platform-auth";
import { timingSafeEqual } from "crypto";

export const runtime = "nodejs";

function equal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: NextRequest) {
  try {
    if(await limited(req,"platform",20))return NextResponse.json({error:"حاول بعد دقيقة"},{status:429});const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const expectedUsername = String(process.env.SUPER_ADMIN_USERNAME || "").trim();
    const expectedPassword = String(process.env.SUPER_ADMIN_PASSWORD || "");
    const sessionSecret = String(process.env.SUPER_ADMIN_SESSION_SECRET || "");

    if (!expectedUsername || !expectedPassword || !sessionSecret) {
      return NextResponse.json(
        { error: "إعدادات السوبر أدمن غير مكتملة. تأكد من متغيرات البيئة الثلاثة في Vercel." },
        { status: 503 }
      );
    }

    // Every login is checked against the current Production environment variables.
    // There is intentionally no attempt counter or temporary lockout.
    if (!equal(username, expectedUsername) || !equal(password, expectedPassword)) {
      return NextResponse.json(
        { error: "اسم المستخدم أو كلمة المرور غير صحيحة. تأكد من القيم المحفوظة في Vercel ثم أعد النشر." },
        { status: 401 }
      );
    }

    const timestamp = new Date().toISOString();
    const db = await getDb();
    const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown").slice(0, 100);
    await db.collection("platformLoginAttempts").deleteOne({ _id: ip as any });

    await db.collection("platform_admins").updateOne(
      { _id: "primary" } as any,
      {
        $set: {
          username: expectedUsername,
          passwordHash: hashPassword(expectedPassword),
          role: "super_admin",
          status: "active",
          updatedAt: timestamp
        },
        $setOnInsert: { createdAt: timestamp }
      },
      { upsert: true }
    );

    return platformCookie(NextResponse.json({ ok: true }));
  } catch {
    return NextResponse.json({ error: "تعذر تسجيل الدخول." }, { status: 500 });
  }
}

export async function GET() {
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  const token = jar.get(PLATFORM_COOKIE)?.value || "";
  const { validPlatformToken } = await import("@/lib/platform-auth");
  return NextResponse.json({ authenticated: validPlatformToken(token) });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(PLATFORM_COOKIE);
  return response;
}
