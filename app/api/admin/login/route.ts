import {limited} from "@/lib/throttle";
import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "crypto";
import {COOKIE,adminCookieName,makeToken} from "@/lib/auth";
import {getDb} from "@/lib/db";
import {verifyPassword} from "@/lib/platform-auth";

export const runtime="nodejs";

function safeEqual(a:string,b:string){
 const x=Buffer.from(a),y=Buffer.from(b);
 return x.length===y.length&&timingSafeEqual(x,y);
}
function active(t:any){
 return !!t&&t.status==="active"&&(!t.subscription?.status||t.subscription.status==="active")&&(!t.subscription?.endsAt||new Date(t.subscription.endsAt).getTime()>Date.now());
}
export async function POST(req:NextRequest){
 try{
  const contentLength=Number(req.headers.get("content-length")||0);
  if(contentLength>8192)return NextResponse.json({error:"حجم الطلب كبير جداً."},{status:413});
  if(await limited(req,"login",20))return NextResponse.json({error:"حاول بعد دقيقة"},{status:429});
  const b=await req.json().catch(()=>null);
  if(!b||typeof b!=="object"||Array.isArray(b))return NextResponse.json({error:"بيانات تسجيل الدخول غير صالحة."},{status:400});
  const db=await getDb();
  const slug=b?.slug,tenantId=slug;
  if(!slug||slug!==req.headers.get("x-tenant-slug"))return NextResponse.json({error:"المتجر غير محدد"},{status:400});
   if(!process.env.SESSION_SECRET)return NextResponse.json({error:"إعدادات الجلسة غير مكتملة."},{status:503});
   if(!/^[a-z0-9-]{1,48}$/.test(slug)||typeof b.username!=="string"||typeof b.password!=="string")
    return NextResponse.json({error:"اسم المستخدم أو كلمة المرور غير صحيحة."},{status:401});
   const t=await db.collection("tenants").findOne({$or:[{slug},{_id:slug}]} as any);
   if(!t||!active(t))return NextResponse.json({error:"المتجر غير نشط أو انتهى اشتراكه. راجع السوبر أدمن."},{status:403});
   const tenantCredentials=String(b.username).trim()===String(t.adminUsername||"").trim()&&verifyPassword(b.password,String(t.adminPasswordHash||""));
   const legacyRoyalCredentials=slug==="royal"&&!t.adminPasswordHash&&!!process.env.ADMIN_USERNAME&&!!process.env.ADMIN_PASSWORD&&safeEqual(b.username,process.env.ADMIN_USERNAME)&&safeEqual(b.password,process.env.ADMIN_PASSWORD);
   if(!tenantCredentials&&!legacyRoyalCredentials)return NextResponse.json({error:"اسم المستخدم أو كلمة المرور غير صحيحة."},{status:401});
  const response=NextResponse.json({ok:true,tenantId});
  response.cookies.set(adminCookieName(tenantId),makeToken(tenantId,t.sessionVersion),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:604800});
  return response;
 }catch{
  return NextResponse.json({error:"تعذر إتمام تسجيل الدخول."},{status:500});
 }
}
export async function DELETE(req:NextRequest){
 const slug=req.headers.get("x-tenant-slug")||"royal";
 const r=NextResponse.json({ok:true});
 if(/^[a-z0-9-]{1,48}$/.test(slug))r.cookies.delete(adminCookieName(slug));
 if(slug==="royal")r.cookies.delete(COOKIE);
 return r;
}
