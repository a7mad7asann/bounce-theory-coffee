export type AdminRoute =
  | "/admin/login"
  | "/admin"
  | "/admin/homepage"
  | "/admin/content"
  | "/admin/products"
  | "/admin/inventory"
  | "/admin/orders"
  | "/admin/shipping"
  | "/admin/coupons"
  | "/admin/banners"
  | "/admin/quiz"
  | "/admin/media"
  | "/admin/campaigns"
  | "/admin/loyalty"
  | "/admin/analytics"
  | "/admin/settings";

export interface ToastItem {
  id: string;
  kind: "success" | "error" | "info" | "warning";
  message: string;
}

export interface CampaignRecord {
  id: string;
  name: string;
  platform: "facebook" | "instagram" | "tiktok" | "whatsapp" | "google" | "other";
  objective: string;
  budgetPiastres: number;
  actualSpendPiastres: number;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  destinationPath: string;
  associatedCouponCode: string | null;
  status: "draft" | "active" | "paused" | "completed";
  startsAt: string | null;
  endsAt: string | null;
  notes: string;
  createdAt: string;
}

export interface MediaAssetRecord {
  id: string;
  bucket: string;
  storagePath: string;
  publicUrl: string;
  folder: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  altAr: string;
  altEn: string;
  isRepoAsset: boolean;
  createdAt: string;
}

export interface InventoryMovementRecord {
  id: string;
  variantId: string;
  sku?: string;
  orderId: string | null;
  delta: number;
  balanceAfter: number;
  reason: string;
  note: string;
  createdAt: string;
}

export interface SiteVersionSummary {
  id: string;
  version_number: number;
  revision: number;
  status: "draft" | "published" | "archived";
  label: string;
  scheduled_publish_at: string | null;
  published_at: string | null;
  updated_at: string;
  created_at: string;
  document?: any;
}

export interface LoyaltyTransactionRecord {
  id: string;
  walletId: string;
  cardHint?: string;
  orderId: string | null;
  deltaPoints: number;
  balanceAfter: number;
  reason: string;
  note: string;
  createdAt: string;
}
