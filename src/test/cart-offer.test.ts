import { webcrypto } from "node:crypto";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hasActiveCartOffer, startCartOffer } from "@/lib/cart-offer.server";
import { CART_OFFER_DURATION_MS, isCartOfferVariant } from "@/lib/offers";

vi.mock("@tanstack/react-start/server", () => ({
  getCookie: vi.fn(),
  setCookie: vi.fn(),
}));

describe("30 ml cart offer window", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T12:00:00Z"));
    vi.stubGlobal("crypto", webcrypto);
    vi.stubEnv("ITTRAFA_SUPABASE_SECRET_KEY", "test-only-cart-offer-secret");
  });

  afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("keeps the same 30-minute deadline when the cart reopens and rejects an expired window", async () => {
    const initial = await startCartOffer();
    expect(initial.expiresAt).toBe(initial.serverNow + CART_OFFER_DURATION_MS);
    const [, cookie, options] = vi.mocked(setCookie).mock.calls[0];
    expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    vi.mocked(getCookie).mockReturnValue(cookie);

    vi.setSystemTime(initial.serverNow + 120_000);
    expect((await startCartOffer()).expiresAt).toBe(initial.expiresAt);
    expect(await hasActiveCartOffer()).toBe(true);

    vi.setSystemTime(initial.serverNow + CART_OFFER_DURATION_MS);
    expect(await hasActiveCartOffer()).toBe(false);
    expect((await startCartOffer()).expiresAt).toBe(initial.expiresAt);
    expect(setCookie).toHaveBeenCalledTimes(1);
  });

  it("rejects a modified expiry and keeps other sizes out of the cart offer", async () => {
    const initial = await startCartOffer();
    const [, cookie] = vi.mocked(setCookie).mock.calls[0];
    vi.mocked(getCookie).mockReturnValue(
      cookie.replace(/^\d+/, String(initial.expiresAt! + 30_000)),
    );
    expect(await hasActiveCartOffer()).toBe(false);
    expect(isCartOfferVariant("30 ml", "royal-oud")).toBe(true);
    expect(isCartOfferVariant("10 ml", "royal-oud")).toBe(false);
    expect(isCartOfferVariant("30 ml", "other-fragrance")).toBe(false);
  });
});
