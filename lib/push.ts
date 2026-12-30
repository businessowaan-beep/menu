import webpush from "web-push";

type PushStatus = "new" | "confirmed" | "preparing" | "ready" | "out_for_delivery" | "completed" | "cancelled";

const messages: Record<PushStatus, { title: string; body: string }> = {
  new: { title: "تم استلام طلبك", body: "وصل طلبك إلى المتجر بنجاح." },
  confirmed: { title: "تم تأكيد طلبك", body: "المتجر أكد طلبك وسيبدأ بتجهيزه." },
  preparing: { title: "طلبك قيد التحضير 🍳", body: "يتم الآن تجهيز طلبك بعناية." },
  ready: { title: "طلبك جاهز 🎉", body: "طلبك جاهز للاستلام من المتجر." },
  out_for_delivery: { title: "طلبك خرج للتوصيل 🛵", body: "المندوب في طريقه إليك." },
  completed: { title: "اكتمل طلبك", body: "شكراً لطلبك، نتمنى لك يوماً سعيداً." },
  cancelled: { title: "تم إلغاء الطلب", body: "يرجى التواصل مع المتجر إذا كنت بحاجة للمساعدة." },
};

export async function sendOrderStatusPush(subscription: unknown, status: string, orderNumber: string, fulfillmentType?: string) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey || !subscription || !(status in messages)) return false;
  const message = { ...messages[status as PushStatus] };
  if (status === "ready" && fulfillmentType === "delivery") {
    message.title = "طلبك جاهز وانطلق للتوصيل 🛵";
    message.body = "طلبك جاهز، والمندوب انطلق الآن لتوصيله إليك.";
  }
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:support@menustore.app", publicKey, privateKey);
    await webpush.sendNotification(subscription as webpush.PushSubscription, JSON.stringify({
      title: message.title,
      body: message.body,
      tag: "menustore-" + orderNumber,
      url: "/",
      orderNumber,
    }));
    return true;
  } catch (error: any) {
    if (error?.statusCode === 404 || error?.statusCode === 410) return false;
    console.error("Order push notification failed", error?.statusCode);
    return false;
  }
}
