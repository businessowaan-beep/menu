import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getAdminTenantId } from "@/lib/auth";
import { getActiveTenant } from "@/lib/tenant";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const maxSize = 3 * 1024 * 1024;
export async function POST(req: NextRequest) {
  const tenantId = await getAdminTenantId();
  if (!tenantId) return NextResponse.json({error:"غير مصرح"},{status:401});
  try {
    const form = await req.formData();
    const file = form.get("image");
    if (!(file instanceof File) || !["image/jpeg","image/png","image/webp"].includes(file.type) || file.size < 1 || file.size > maxSize)
      return NextResponse.json({error:"اختر صورة JPG أو PNG أو WebP بحجم لا يتجاوز 3 ميجابايت"},{status:400});
    const bytes = Buffer.from(await file.arrayBuffer());
    const jpeg = bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
    const png = bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp = bytes.subarray(0,4).toString()==="RIFF" && bytes.subarray(8,12).toString()==="WEBP";
    if (!((file.type==="image/jpeg"&&jpeg)||(file.type==="image/png"&&png)||(file.type==="image/webp"&&webp)))
      return NextResponse.json({error:"ملف الصورة غير صالح"},{status:400});
    const db=await getDb(), version=crypto.randomUUID();
    await db.collection("store_menu_images").updateOne({_id:tenantId} as any,{$set:{tenantId,data:bytes.toString("base64"),contentType:file.type,version}},{upsert:true});
    await db.collection("settings").updateOne({tenantId},{$set:{menuImageVersion:version},$setOnInsert:{_id:"settings:"+tenantId,tenantId}},{upsert:true});
    return NextResponse.json({ok:true,version});
  } catch { return NextResponse.json({error:"تعذر رفع الصورة"},{status:500}); }
}
export async function GET(req: NextRequest) {
  const slug=req.nextUrl.searchParams.get("slug")||"";
  if(!await getActiveTenant(slug)) return new NextResponse(null,{status:404});
  const image=await (await getDb()).collection("store_menu_images").findOne({tenantId:slug});
  if(!image?.data) return new NextResponse(null,{status:404});
  return new NextResponse(Buffer.from(image.data,"base64"),{headers:{"Content-Type":image.contentType,"Cache-Control":"public, max-age=3600, must-revalidate","X-Content-Type-Options":"nosniff"}});
}
