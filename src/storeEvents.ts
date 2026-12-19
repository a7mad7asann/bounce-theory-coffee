// The host may supply consent-managed tags. Never pass form values or WhatsApp URLs.
type Tags = {
  gtag?: (command: "event", event: string, data: object) => void;
  fbq?: (command: "track", event: string, data: object) => void;
};

export function reportStoreEvent(event: "add_to_cart" | "begin_checkout", items: { item_id: string; quantity: number }[]) {
  if (import.meta.env.VITE_STORE_EVENTS !== "true") return;
  const tags = window as Window & Tags;
  try {
    tags.gtag?.("event", event, { items });
    tags.fbq?.("track", event === "add_to_cart" ? "AddToCart" : "InitiateCheckout", {
      content_type: "product",
      contents: items.map(item => ({ id: item.item_id, quantity: item.quantity })),
    });
  } catch {
    // A blocked tag must not interrupt the order.
  }
}
