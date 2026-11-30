import royalOud from "@/assets/royal-oud.jpg";
import velvetRose from "@/assets/velvet-rose.jpg";
import midnightNoir from "@/assets/midnight-noir.jpg";
import goldenAura from "@/assets/golden-aura.jpg";
import oceanVeil from "@/assets/ocean-veil.jpg";
import packaging from "@/assets/packaging.jpg";

// Products store either a full image URL or an "asset:<key>" reference to a bundled photo.
const ASSETS: Record<string, string> = {
  "royal-oud": royalOud,
  "velvet-rose": velvetRose,
  "midnight-noir": midnightNoir,
  "golden-aura": goldenAura,
  "ocean-veil": oceanVeil,
  packaging,
};

export const BUILT_IN_IMAGE_KEYS = Object.keys(ASSETS);

export function resolveImage(ref: string | null | undefined): string {
  if (!ref) return packaging;
  if (ref.startsWith("asset:")) return ASSETS[ref.slice(6)] ?? packaging;
  return ref;
}

export function productGallery(p: { slug: string; image_url: string; gallery: string[] }) {
  const defaultGallery = p.slug === "royal-oud" ? ["asset:packaging"] : [];
  const extra = p.gallery?.length ? p.gallery : defaultGallery;
  return [p.image_url, ...extra].map(resolveImage);
}
