export const SITE_ORIGIN = "https://ittrafa.in";
export const SOCIAL_PROFILES = {
  Instagram: "https://www.instagram.com/ittrafa_perfume/",
  Facebook: "https://www.facebook.com/profile.php?id=61596973453645",
} as const;

export const PUBLIC_PAGES = ["/", "/shop", "/offers", "/gift-box", "/perfume-gifts", "/our-story", "/contact", "/faq"];

const NOINDEX_PAGES = ["/cart", "/order-status", "/support", "/privacy", "/shipping-policy", "/returns", "/terms", "/account", "/login", "/signup", "/forgot-password", "/reset-password"];

export function siteUrl(path: string) {
  return SITE_ORIGIN + (path.replace(/\/+$/, "") || "/");
}

export function shouldNoIndex(path: string) {
  return NOINDEX_PAGES.some((page) => path === page || path.startsWith(page + "/"));
}
