import { getCookie, setCookie } from "@tanstack/react-start/server";
import { CART_OFFER_DURATION_MS } from "./offers";
import { hmacSha256Hex, safeEqual } from "./razorpay.server";

const COOKIE_NAME = "ittrafa-cart-offer-v1";
const COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

function signingSecret() {
  return process.env["ITTRAFA_SUPABASE_SECRET_KEY"] ?? process.env["SUPABASE_SERVICE_ROLE_KEY"];
}

async function readSignedDeadline(secret: string): Promise<number | null> {
  const cookie = getCookie(COOKIE_NAME);
  const match = cookie?.match(/^(\d{13})\.([a-f0-9]{64})$/);
  if (!match) return null;
  const expected = await hmacSha256Hex(secret, `${COOKIE_NAME}:${match[1]}`);
  return safeEqual(expected, match[2]) ? Number(match[1]) : null;
}

export async function startCartOffer() {
  const serverNow = Date.now();
  const secret = signingSecret();
  if (!secret) return { expiresAt: null, serverNow };

  const deadline = await readSignedDeadline(secret);
  if (deadline !== null) return { expiresAt: deadline, serverNow };

  const expiresAt = serverNow + CART_OFFER_DURATION_MS;
  const signature = await hmacSha256Hex(secret, `${COOKIE_NAME}:${expiresAt}`);
  // Keep the signed deadline after it expires so reopening the cart doesn't restart the offer.
  setCookie(COOKIE_NAME, `${expiresAt}.${signature}`, {
    maxAge: COOKIE_MAX_AGE_SECONDS,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return { expiresAt, serverNow };
}

export async function hasActiveCartOffer(): Promise<boolean> {
  const secret = signingSecret();
  if (!secret) return false;
  const deadline = await readSignedDeadline(secret);
  return deadline !== null && deadline > Date.now();
}
