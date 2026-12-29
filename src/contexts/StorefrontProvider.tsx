import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createDefaultStorefrontPayload } from "../lib/defaultStorefront";
import { storefrontApi } from "../lib/api/storefrontApi";
import { isSupabaseConfigured } from "../lib/supabase/client";
import { isWithinSchedule } from "../lib/cairoTime";
import { captureUtmFromUrl } from "../lib/utm";
import type {
  FooterConfig,
  NavbarConfig,
  PageSection,
  PromotionalBannerRecord,
  PublicProductVariant,
  QuizConfig,
  ShippingZone,
  SiteSettings,
  StorefrontPayload,
  SystemMessages,
} from "../types/storefront";

interface StorefrontContextValue {
  data: StorefrontPayload;
  loading: boolean;
  error: string | null;
  isPreview: boolean;
  isLiveBackend: boolean;
  refresh: () => Promise<void>;
}

const defaultPayload = createDefaultStorefrontPayload();

const StorefrontContext = createContext<StorefrontContextValue>({
  data: defaultPayload,
  loading: false,
  error: null,
  isPreview: false,
  isLiveBackend: false,
  refresh: async () => {},
});

export function StorefrontProvider({
  children,
  previewData,
  language = "ar",
}: {
  children: ReactNode;
  previewData?: StorefrontPayload;
  language?: "ar" | "en";
}) {
  const [liveData, setLiveData] = useState<StorefrontPayload>(defaultPayload);
  const request = useRef(0);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [isLiveBackend, setIsLiveBackend] = useState(false);

  const load = useCallback(async () => {
    if (previewData) return;
    if (!isSupabaseConfigured) return; // Static approved defaults render identically without network overhead.
    const id = ++request.current;
    setLoading(true);
    setError(null);
    try {
      const payload = await storefrontApi.getStorefront(language);
      if (id !== request.current) return;
      if (payload?.source !== "database" || !Array.isArray(payload.products) || !Array.isArray(payload.shippingZones)) {
        throw new Error("Missing storefront data");
      }
      const settings = payload.settings;
      const defaults = defaultPayload.settings;
      setIsLiveBackend(true);
      setLiveData({
        ...defaultPayload,
        ...payload,
        settings: {
          ...defaults,
          ...settings,
          siteName: {
            ar: settings?.siteName?.ar?.trim() || defaults.siteName.ar,
            en: settings?.siteName?.en?.trim() || defaults.siteName.en,
          },
          maintenanceMessage: {
            ar: settings?.maintenanceMessage?.ar?.trim() || defaults.maintenanceMessage.ar,
            en: settings?.maintenanceMessage?.en?.trim() || settings?.maintenanceMessage?.ar?.trim() || defaults.maintenanceMessage.en,
          },
        },
        navbar: payload.navbar ?? defaultPayload.navbar,
        footer: payload.footer ?? defaultPayload.footer,
        systemMessages: payload.systemMessages ?? defaultPayload.systemMessages,
        quiz: payload.quiz ?? defaultPayload.quiz,
        sections: Array.isArray(payload.sections) ? payload.sections : defaultPayload.sections,
        products: payload.products.filter(p => p.visible),
        shippingZones: payload.shippingZones.filter(z => z.enabled),
        activeBanners: Array.isArray(payload.activeBanners) ? payload.activeBanners : [],
      });
    } catch (err) {
      // Never masquerade a loading error as out-of-stock!
      if (id !== request.current) return;
      setError(err instanceof Error ? err.message : "Failed to load storefront data");
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [language, previewData]);

  useEffect(() => {
    if (previewData) return;
    captureUtmFromUrl();
    void load();
    window.addEventListener("focus", load);
    return () => {
      ++request.current;
      window.removeEventListener("focus", load);
    };
  }, [load, previewData]);

  const value = useMemo<StorefrontContextValue>(() => {
    const raw = previewData ?? liveData;
    const nowMs = Date.now();
    const filteredSections = raw.sections
      .filter((s) => s.enabled && isWithinSchedule(s.startsAt, s.endsAt, nowMs))
      .sort((a, b) => a.position - b.position);
    const filteredBanners = raw.activeBanners.filter((b) =>
      b.visible && isWithinSchedule(b.startsAt, b.endsAt, nowMs)
    );
    return {
      data: {
        ...raw,
        products: !previewData && isSupabaseConfigured && !isLiveBackend ? [] : raw.products,
        sections: filteredSections,
        activeBanners: filteredBanners,
      },
      loading: previewData ? false : loading,
      error: previewData ? null : error,
      isPreview: Boolean(previewData),
      isLiveBackend: previewData ? false : isLiveBackend,
      refresh: load,
    };
  }, [previewData, liveData, loading, error, isLiveBackend, load]);

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  return useContext(StorefrontContext);
}

// Only a successful catalog response can enable inquiries. A network failure must block checkout.
export function useInquiryOnly() {
  const { data, isLiveBackend, error } = useStorefront();
  return isLiveBackend && !error && data.shippingZones.length === 0 && data.products.length > 0 &&
    data.products.every(product => product.effectivePricePiastres === null);
}

export function useSiteSettings(): SiteSettings {
  return useContext(StorefrontContext).data.settings;
}

export function usePublishedSections(): PageSection[] {
  return useContext(StorefrontContext).data.sections;
}

export function useProducts(): {
  products: PublicProductVariant[];
  loading: boolean;
  error: string | null;
  retry: () => Promise<void>;
  isLiveBackend: boolean;
} {
  const ctx = useContext(StorefrontContext);
  return {
    products: ctx.data.products,
    loading: ctx.loading,
    error: ctx.error,
    retry: ctx.refresh,
    isLiveBackend: ctx.isLiveBackend,
  };
}

export function useProductVariants(): PublicProductVariant[] {
  return useContext(StorefrontContext).data.products;
}

export function useShippingZones(): ShippingZone[] {
  return useContext(StorefrontContext).data.shippingZones;
}

export function useActiveBanners(): PromotionalBannerRecord[] {
  return useContext(StorefrontContext).data.activeBanners;
}

export function useQuizConfiguration(): QuizConfig {
  return useContext(StorefrontContext).data.quiz;
}

export function useWebsiteContent(): {
  navbar: NavbarConfig;
  footer: FooterConfig;
  systemMessages: SystemMessages;
} {
  const { data } = useContext(StorefrontContext);
  return {
    navbar: data.navbar,
    footer: data.footer,
    systemMessages: data.systemMessages,
  };
}
