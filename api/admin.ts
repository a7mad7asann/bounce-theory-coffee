import type { ApiRequest, ApiResponse } from "./_lib/supabase";
import content from "./_handlers/admin/content";
import publish from "./_handlers/admin/publish";
import inventoryAdjust from "./_handlers/admin/inventory/adjust";
import loyaltyIssue from "./_handlers/admin/loyalty/issue";
import orderStatus from "./_handlers/admin/orders/status";

type Handler = (req: ApiRequest, res: ApiResponse) => Promise<unknown> | unknown;

const STATIC_ROUTES: Record<string, Handler> = {
  content,
  publish,
  "inventory/adjust": inventoryAdjust,
  "loyalty/issue": loyaltyIssue,
  "orders/status": orderStatus,
};

function resolveAdminRoute(req: ApiRequest): string {
  const qRoute = req.query?.__route;
  if (typeof qRoute === "string" && qRoute.trim()) {
    return qRoute.replace(/^\/+|\/+$/g, "");
  }
  if (Array.isArray(qRoute) && qRoute.length > 0) {
    return qRoute.join("/").replace(/^\/+|\/+$/g, "");
  }
  if (typeof req.url === "string") {
    const pathname = req.url.split("?")[0] || "";
    return pathname.replace(/^\/api\/admin\/?/, "").replace(/\/+$/, "");
  }
  return "";
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const route = resolveAdminRoute(req);

  const staticTarget = STATIC_ROUTES[route];
  if (staticTarget) {
    return staticTarget(req, res);
  }

  const orderStatusMatch = /^orders\/([^/]+)\/status$/.exec(route);
  if (orderStatusMatch) {
    req.query = { ...(req.query || {}), id: orderStatusMatch[1] };
    return orderStatus(req, res);
  }

  return res.status(404).json({ error: "Admin API route not found" });
}
