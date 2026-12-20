/**
 * Server-side validation helpers shared by Server Actions.
 * Never rely on client-side HTML validation alone.
 */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string) {
  return value.length >= 5 && value.length <= 254 && EMAIL_RE.test(value);
}

export function normalizeEmail(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

/** Password policy: 8-72 chars (bcrypt limit), at least one letter and one number. */
export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (new TextEncoder().encode(password).length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

export function isValidPhone(value: string, { required = false } = {}) {
  if (!value) return !required;
  if (value.length > 20) return false;
  if (!/^[0-9+\-\s()]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

/** Only allow same-origin relative paths; blocks //evil.com, /\\evil.com and control chars. */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const path = value.trim();
  if (!path || path.length > 500) return null;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (path.includes("\\") || /[\u0000-\u001f\u007f]/.test(path)) return null;
  return path;
}

/** Safe status codes / enum checks */
export function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : null;
}

export function clampInt(value: unknown, min: number, max: number, fallback: number) {
  const parsed = Math.round(Number(value));
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function cleanText(value: unknown, maxLength: number) {
  return String(value ?? "").trim().slice(0, maxLength);
}

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

/**
 * Compare a customer-supplied phone with the phone stored on an order.
 * Full local numbers match on their last 10 digits (tolerating country/trunk
 * prefixes), and shorter landline numbers must be supplied in full.
 */
export function phoneMatches(storedPhone: string, suppliedPhone: string) {
  const stored = digitsOnly(storedPhone);
  const supplied = digitsOnly(suppliedPhone);
  if (!stored || !supplied) return false;
  const significantLength = Math.min(10, stored.length);
  if (supplied.length < significantLength) return false;
  return stored.endsWith(supplied.slice(-significantLength));
}
