/**
 * UUID v4 for client-created rows (listings, give posts).
 *
 * `crypto.randomUUID()` only exists in secure contexts
 * (HTTPS or localhost). Testing the app from a phone over a
 * plain-HTTP LAN/hotspot address — http://192.168.x.x:3002 —
 * is NOT a secure context, so randomUUID is undefined there
 * and publishing crashed (Lucas, 2026-12-12). Fallback:
 * build a v4 UUID from `crypto.getRandomValues`, which IS
 * available in insecure contexts.
 */
export function newId(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10xx
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
