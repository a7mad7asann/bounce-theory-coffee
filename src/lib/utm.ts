const UTM_STORAGE_KEY = "sokoon-utm-v1";

export interface UtmAttribution {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  landing_path: string;
  captured_at: string;
}

export function captureUtmFromUrl(): UtmAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get("utm_source");
    const medium = params.get("utm_medium");
    const campaign = params.get("utm_campaign");
    const content = params.get("utm_content");
    if (source || medium || campaign || content) {
      const data: UtmAttribution = {
        utm_source: source ? source.slice(0, 120) : null,
        utm_medium: medium ? medium.slice(0, 120) : null,
        utm_campaign: campaign ? campaign.slice(0, 160) : null,
        utm_content: content ? content.slice(0, 160) : null,
        landing_path: window.location.pathname,
        captured_at: new Date().toISOString(),
      };
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(data));
      return data;
    }
    return getStoredUtm();
  } catch {
    return null;
  }
}

export function getStoredUtm(): UtmAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UtmAttribution;
  } catch {
    return null;
  }
}
