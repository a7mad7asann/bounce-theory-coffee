import type {
  CheckoutQuote,
  PromotionalBannerRecord,
  PublicProductVariant,
  QuizConfig,
  ShippingZone,
  StorefrontPayload,
} from "../../types/storefront";
import { getStoredUtm } from "../utm";

export interface CreateOrderInput {
  requestKey: string;
  items: { variantId: string; quantity: number }[];
  governorateCode: string;
  couponCode?: string;
  loyaltyCardCode?: string;
  loyaltyPointsToRedeem?: number;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  orderNotes?: string;
  language: "ar" | "en";
}

export interface CreateOrderResult {
  orderId: string;
  orderNo: string;
  status: string;
  totalPiastres: number;
  subtotalPiastres: number;
  discountPiastres: number;
  loyaltyDiscountPiastres: number;
  shippingFeePiastres: number;
  whatsappMessage: string;
  whatsappUrl: string;
  duplicate: boolean;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => null);
  if (!body) throw new Error("Store API unavailable (" + response.status + ")");
  if (!response.ok) {
    const errMsg = typeof body?.error === "string" ? body.error : `HTTP ${response.status}`;
    throw new Error(errMsg);
  }
  return body as T;
}

export const storefrontApi = {
  getStorefront: (lang: "ar" | "en") => fetchJson<StorefrontPayload>(`/api/storefront?lang=${lang}`),
  getProducts: () => fetchJson<{ products: PublicProductVariant[]; source: string }>("/api/products"),
  getShippingZones: () => fetchJson<{ zones: ShippingZone[] }>("/api/shipping"),
  getQuiz: () => fetchJson<{ quiz: QuizConfig }>("/api/quiz"),
  getBanners: () => fetchJson<{ banners: PromotionalBannerRecord[] }>("/api/storefront?banners_only=1"),
  validateCoupon: (payload: { code: string; items: { variantId: string; quantity: number }[]; governorateCode?: string }) =>
    fetchJson<{
      valid: boolean;
      code: string;
      discountPiastres: number;
      freeShipping: boolean;
      messageAr: string;
      messageEn: string;
    }>("/api/coupons/validate", { method: "POST", body: JSON.stringify(payload) }),
  getQuote: (payload: {
    items: { variantId: string; quantity: number }[];
    governorateCode: string;
    couponCode?: string;
    loyaltyCardCode?: string;
    loyaltyPointsToRedeem?: number;
  }) => fetchJson<CheckoutQuote>("/api/checkout/quote", { method: "POST", body: JSON.stringify(payload) }),
  createOrder: (input: CreateOrderInput) => {
    const utm = getStoredUtm();
    return fetchJson<CreateOrderResult>("/api/orders", {
      method: "POST",
      body: JSON.stringify({ ...input, utm }),
    });
  },
  lookupLoyaltyCard: (cardCode: string) =>
    fetchJson<{ valid: boolean; balancePoints: number; lifetimeEarned: number; valuePiastres: number }>(
      "/api/loyalty/lookup",
      { method: "POST", body: JSON.stringify({ cardCode }) }
    ),
  trackEvent: (eventName: string, payload: Record<string, unknown> = {}) => {
    const utm = getStoredUtm();
    return fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, payload, utm }),
      keepalive: true,
    }).catch(() => {});
  },
};
