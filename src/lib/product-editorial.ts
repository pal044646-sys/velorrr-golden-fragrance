import royalOudLifestyle from "@/assets/product-editorial/royal-oud.jpg";
import velvetRoseLifestyle from "@/assets/product-editorial/velvet-rose.jpg";
import midnightNoirLifestyle from "@/assets/product-editorial/midnight-noir.jpg";
import goldenAuraLifestyle from "@/assets/product-editorial/golden-aura.jpg";
import oceanVeilLifestyle from "@/assets/product-editorial/ocean-veil.jpg";
import type { Product } from "./store.functions";

type ProductEditorial = {
  description: string;
  headline: string;
  image: string;
  imageAlt: string;
  sweetness: string;
  dateNight: string;
  audience: string;
};

export function fragranceLayers(product: Pick<Product, "top_notes" | "heart_notes" | "base_notes">) {
  return [
    { name: "Top", notes: product.top_notes, moment: "The opening of the fragrance" },
    { name: "Heart", notes: product.heart_notes, moment: "The scent as it settles" },
    { name: "Base", notes: product.base_notes, moment: "The notes that linger" },
  ].filter(({ notes }) => notes.trim().length > 0);
}

export const productEditorial: Partial<Record<string, ProductEditorial>> = {
  "royal-oud": {
    description: "Royal Oud opens with dry saffron and a bright touch of bergamot. As the citrus fades, dark oud comes through with a trace of rose. Warm amber and creamy sandalwood round out the woods in the dry-down. This unisex perfume suits anyone who likes a rich woody scent for evenings and celebrations.",
    headline: "Oud after dark",
    image: royalOudLifestyle,
    imageAlt: "Royal Oud on a dark wood table with saffron and oud wood",
    sweetness: "Amber gives it a little warmth and sweetness. Oud and sandalwood are the most noticeable notes.",
    dateNight: "Yes. Its combination of saffron, rose and warm woods works well for an evening dinner or a special occasion.",
    audience: "Royal Oud is unisex. It suits anyone drawn to deep woods, warm amber and the dry spice of saffron.",
  },
  "velvet-rose": {
    description: "Velvet Rose starts with a light sparkle of pink pepper and juicy lychee. Fresh rose unfolds alongside airy peony as the fruit softens. White musk gives the dry-down a clean, soft finish. This unisex floral works for everyday wear and for occasions when you want a gentler scent.",
    headline: "Rose in soft focus",
    image: velvetRoseLifestyle,
    imageAlt: "Velvet Rose on a sunlit vanity with rose and peony petals",
    sweetness: "Lychee adds a gentle fruity sweetness at first. Rose, peony and white musk come through as it settles.",
    dateNight: "Yes. The soft rose and white musk make it a good choice for a close-up dinner date.",
    audience: "Velvet Rose is unisex. Try it if you like fresh petals, a little fruit and a clean musk finish.",
  },
  "midnight-noir": {
    description: "Midnight Noir opens with a sharp kick of black pepper. Warm spices and nutty tonka develop as the opening softens. Vanilla smooths the dry woods underneath, leaving a darker, gently sweet finish. This unisex scent is a natural fit for nights out and for anyone drawn to warm spice.",
    headline: "Black pepper. Dark woods.",
    image: midnightNoirLifestyle,
    imageAlt: "Midnight Noir on a dark nightstand with peppercorns and vanilla",
    sweetness: "The vanilla and tonka add sweetness in the dry-down. Black pepper and dark woods give the fragrance a drier edge.",
    dateNight: "Yes. The shift from black pepper to warm vanilla and woods makes it a good pick for an evening date.",
    audience: "Midnight Noir is unisex. It suits people who enjoy warm spicy perfumes with a smooth vanilla finish.",
  },
  "golden-aura": {
    description: "Golden Aura opens with the bright zest of bergamot. Orange blossom adds a soft floral heart as the citrus settles. Amber warms the dry-down and gives the scent a gently sweet finish. This unisex citrus-amber perfume works for daytime plans and relaxed gatherings.",
    headline: "Citrus with an amber finish",
    image: goldenAuraLifestyle,
    imageAlt: "Golden Aura in afternoon sunlight with citrus and orange blossom",
    sweetness: "Orange blossom and amber bring a soft sweetness. Zesty bergamot keeps the opening bright.",
    dateNight: "Yes, especially if you like a bright citrus opening and a warm finish. It also works well for a daytime date.",
    audience: "Golden Aura is unisex. It suits anyone who likes citrus perfumes that settle into soft florals and warm amber.",
  },
  "ocean-veil": {
    description: "Ocean Veil opens with a crisp citrus lift. Cool marine notes bring an airy, watery quality to the heart. Clean musk softens the dry-down and leaves a fresh finish. This unisex aquatic is easy to wear for everyday plans, warm weather and travel.",
    headline: "Cool water. Clean musk.",
    image: oceanVeilLifestyle,
    imageAlt: "Ocean Veil on a pale vanity with citrus peel and rippling light",
    sweetness: "It leans crisp and aquatic. The citrus is bright up front and the dry-down is clean musk.",
    dateNight: "Yes, if you prefer a fresh, understated fragrance. It also suits a casual coffee date or a warm evening outdoors.",
    audience: "Ocean Veil is unisex. It suits anyone who likes fresh citrus, marine notes and a clean musk finish.",
  },
};
