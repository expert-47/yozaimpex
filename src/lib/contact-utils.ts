/**
 * True only for a plausible, real phone number. Placeholder values such as
 * "+00 000 000 0000" are rejected so they are never rendered or published.
 */
export function hasRealPhone(value?: string | null): boolean {
  if (!value) return false;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  if (/^0+$/.test(digits)) return false;
  if (/(\d)\1{6,}/.test(digits)) return false;
  return true;
}

/** Build a dialable link without changing the stored display format. */
export function phoneHref(value: string): string {
  const digits = value.replace(/\D/g, "");
  let dialable = digits;
  if (value.trim().startsWith("+")) dialable = `+${digits}`;
  else if (digits.startsWith("00")) dialable = `+${digits.slice(2)}`;
  else if (digits.startsWith("0")) dialable = `+44${digits.slice(1)}`;
  else if (digits.startsWith("44")) dialable = `+${digits}`;
  // The UK trunk prefix is optional in display formats like +44 (0)7474….
  return `tel:${dialable.replace(/^\+440/, "+44")}`;
}

export function hasRealAddress(value?: string | null): boolean {
  if (!value || !value.trim()) return false;
  return !/sample\s*street|your\s+city|placeholder/i.test(value);
}

export function hasRealEmail(value?: string | null): boolean {
  return Boolean(value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()));
}
