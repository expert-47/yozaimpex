/**
 * GBP price formatting for the UK storefront.
 *
 * Prices are stored as plain numbers (major units, e.g. 129 or 24.99) and
 * always displayed in pounds sterling with en-GB formatting so shoppers
 * never see a bare number or a dollar sign.
 */
const gbpFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const gbpFormatterExact = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format a GBP amount, dropping trailing pennies for whole pounds (129 -> "£129", 24.5 -> "£24.50"). */
export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return gbpFormatterExact.format(0);
  }
  return Number.isInteger(value)
    ? gbpFormatter.format(value)
    : gbpFormatterExact.format(value);
}

/** Format a GBP amount always to the nearest penny (used in feeds/schema where precision matters). */
export function formatPriceExact(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return gbpFormatterExact.format(0);
  }
  return gbpFormatterExact.format(value);
}

/** Numeric GBP value with exactly two decimals, for structured data / merchant feeds (129 -> "129.00"). */
export function gbpAmount(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "0.00";
  }
  return value.toFixed(2);
}
