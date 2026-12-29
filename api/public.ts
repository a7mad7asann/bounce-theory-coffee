import type { ApiRequest, ApiResponse } from "./_lib/supabase.js";
import storefront from "./_handlers/storefront.js";
import products from "./_handlers/products.js";
import shipping from "./_handlers/shipping.js";
import quiz from "./_handlers/quiz.js";
import orders from "./_handlers/orders.js";
import couponsValidate from "./_handlers/coupons/validate.js";
import checkoutQuote from "./_handlers/checkout/quote.js";
import loyaltyLookup from "./_handlers/loyalty/lookup.js";
import analyticsEvent from "./_handlers/analytics/event.js";

type Handler = (req: ApiRequest, res: ApiResponse) => Promise<unknown> | unknown;

const ROUTES: Record<string, Handler> = {
  storefront,
  products,
  shipping,
  quiz,
  orders,
  "coupons/validate": couponsValidate,
  "checkout/quote": checkoutQuote,
  "loyalty/lookup": loyaltyLookup,
  "analytics/event": analyticsEvent,
};

function resolvePublicRoute(req: ApiRequest): string {
  const qRoute = req.query?.__route;
  if (typeof qRoute === "string" && qRoute.trim()) {
    return qRoute.replace(/^\/+|\/+$/g, "");
  }
  if (Array.isArray(qRoute) && qRoute.length > 0) {
    return qRoute.join("/").replace(/^\/+|\/+$/g, "");
  }
  if (typeof req.url === "string") {
    const pathname = req.url.split("?")[0] || "";
    return pathname.replace(/^\/api\/?/, "").replace(/\/+$/, "");
  }
  return "";
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const route = resolvePublicRoute(req);
  const target = ROUTES[route];
  if (!target) {
    return res.status(404).json({ error: "API route not found" });
  }
  return target(req, res);
}
