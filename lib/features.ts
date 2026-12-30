export const labels={kds:"شاشة المطبخ",promotions:"العروض والكوبونات",reviews:"تقييم الطلبات",analytics:"التحليلات المتقدمة",printing:"إعدادات الطباعة",branches:"الفروع (تجهيز)",gateway:"الدفع الإلكتروني (تجهيز)"}
export const keys=Object.keys(labels)
export const overrides=(v:any)=>Object.fromEntries(keys.filter(k=>typeof v?.[k]==="boolean").map(k=>[k,v[k]]))
