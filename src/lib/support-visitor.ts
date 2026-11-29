const KEY = "ittrafa-support-visitor-v1";
const LEGACY_KEY = "velorrr-support-visitor-v1";
// Secret random key that ties this browser to its own support chats.
export function getVisitorKey(): string {
  const current = localStorage.getItem(KEY);
  if (current && /^[a-f0-9]{48}$/.test(current)) return current;
  let k = localStorage.getItem(LEGACY_KEY);
  if (!k || !/^[a-f0-9]{48}$/.test(k)) {
    const b = new Uint8Array(24);
    crypto.getRandomValues(b);
    k = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  }
  localStorage.setItem(KEY, k);
  localStorage.removeItem(LEGACY_KEY);
  return k;
}
