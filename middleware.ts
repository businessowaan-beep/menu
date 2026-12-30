import {NextRequest,NextResponse} from "next/server";

import {isPlatformHost,hostOf} from "@/lib/hosts";
export async function middleware(req:NextRequest){
 const host=hostOf(req);
 if(isPlatformHost(host))return NextResponse.next();
 const path=req.nextUrl.pathname;
 if(path==="/api/internal/domain-resolve"||path.startsWith("/_next/")||path==="/favicon.ico"||path==="/robots.txt"||path==="/sitemap.xml"||!path.startsWith("/api/")&&/\.[a-z0-9]{2,8}$/i.test(path))return NextResponse.next();
 const lookup=new URL("/api/internal/domain-resolve",req.url);
 lookup.searchParams.set("host",host);
 try{
  const response=await fetch(lookup,{headers:{"x-domain-lookup":"middleware"},cache:"no-store"});
  if(!response.ok)throw new Error("Domain lookup failed");
  const data=await response.json() as {slug?:string};
  if(!data.slug||!/^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/.test(data.slug))throw new Error("Domain is not active");
  if(path.startsWith("/api/")){
   const slug=path.startsWith("/api/admin/")?req.headers.get("x-tenant-slug"):path.startsWith("/api/product-image/")?req.nextUrl.searchParams.get("tenant"):["/api/menu","/api/store/branding"].includes(path)?req.nextUrl.searchParams.get("slug"):path==="/api/orders"||path.startsWith("/api/track/")?data.slug:null;
   if(slug!==data.slug)return NextResponse.json({error:"المتجر غير متاح"},{status:403});
   const headers=new Headers(req.headers);headers.set("x-mapped-store",data.slug);return NextResponse.next({request:{headers}})
  }
  if(path.startsWith("/order/track/"))return NextResponse.next();
  const target=req.nextUrl.clone();
  if(path==="/"||path==="")target.pathname="/"+data.slug;
  else if(path==="/admin"||path==="/admin/")target.pathname="/"+data.slug+"/admin";
  else target.pathname="/domain-unavailable";
  return NextResponse.rewrite(target);
 }catch{if(path.startsWith("/api/"))return NextResponse.json({error:"المتجر غير متاح"},{status:403});
  const target=req.nextUrl.clone();
  target.pathname="/domain-unavailable";
  target.search="";
  return NextResponse.rewrite(target);
 }
}
export const config={matcher:["/((?!_next/|favicon.ico|robots.txt|sitemap.xml).*)"]};
