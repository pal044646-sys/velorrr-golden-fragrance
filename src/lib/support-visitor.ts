const KEY = "velorrr-support-visitor-v1";
// Secret random key that ties this browser to its own support chats.
export function getVisitorKey(): string {
  let k = localStorage.getItem(KEY);
  if (!k || k.length < 32) {
    const b = new Uint8Array(24);
    crypto.getRandomValues(b);
    k = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(KEY, k);
  }
  return k;
}
