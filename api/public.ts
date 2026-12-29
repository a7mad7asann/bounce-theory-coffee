import type { ApiRequest, ApiResponse } from "./_lib/supabase";
import storefront from "./_handlers/storefront";
import products from "./_handlers/products";
import shipping from "./_handlers/shipping";
import quiz from "./_handlers/quiz";
import orders from "./_handlers/orders";
import couponsValidate from "./_handlers/coupons/validate";
import checkoutQuote from "./_handlers/checkout/quote";
import loyaltyLookup from "./_handlers/loyalty/lookup";
import analyticsEvent from "./_handlers/analytics/event";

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
