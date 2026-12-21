// Money helpers. All amounts are stored as integer minor units ("cents")
// so arithmetic never drifts the way floating point does.

export const MAX_AMOUNT = 99_999_999_999; // 999,999,999.99

const formatterCache = new Map();

function getFormatter(currency, options = {}) {
  const key = `${currency}|${JSON.stringify(options)}`;
  let fmt = formatterCache.get(key);
  if (!fmt) {
    try {
      fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency, ...options });
    } catch {
      fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', ...options });
    }
    formatterCache.set(key, fmt);
  }
  return fmt;
}

/** Number of decimals a currency is normally shown with (USD 2, JPY 0). */
export function currencyDecimals(currency) {
  return getFormatter(currency).resolvedOptions().maximumFractionDigits;
}

/** The symbol for a currency, e.g. "$", "€", "¥", "CA$". */
export function currencySymbol(currency) {
  const part = getFormatter(currency).formatToParts(1).find((p) => p.type === 'currency');
  return part ? part.value : currency;
}

/** True when the locale writes the symbol after the number ("12,00 €"). */
export function symbolAfterNumber(currency) {
  const parts = getFormatter(currency).formatToParts(1);
  const cur = parts.findIndex((p) => p.type === 'currency');
  const num = parts.findIndex((p) => p.type === 'integer');
  return cur > num;
}

const MINUS = '−';

/**
 * Format cents as currency.
 * @param {number} cents
 * @param {object} opts
 * @param {string} opts.currency ISO 4217 code
 * @param {'auto'|'always'|'never'} [opts.sign] 'always' prefixes + / −
 * @param {boolean} [opts.compact] 1.2K style, for axes and tight spots
 * @param {boolean} [opts.whole] drop the fraction digits
 */
export function formatMoney(cents, { currency = 'USD', sign = 'auto', compact = false, whole = false } = {}) {
  const value = (Number(cents) || 0) / 100;
  const options = {};
  if (compact) {
    options.notation = 'compact';
    options.maximumFractionDigits = Math.abs(value) >= 1000 ? 1 : 0;
    options.minimumFractionDigits = 0;
  } else if (whole) {
    options.maximumFractionDigits = 0;
    options.minimumFractionDigits = 0;
  }
  if (sign === 'always') options.signDisplay = 'exceptZero';
  if (sign === 'never') options.signDisplay = 'never';
  const out = getFormatter(currency, options).format(sign === 'never' ? Math.abs(value) : value);
  // Use a true minus sign: it is the same width as "+" and easier to scan.
  return out.replace('-', MINUS);
}

/**
 * Parse what a person typed into an amount field. Accepts "1,234.56",
 * "1234,56", "$ 12", "12." and so on. Returns cents, or NaN when unreadable.
 */
export function parseAmount(input) {
  if (typeof input === 'number') {
    return Number.isFinite(input) ? Math.round(input * 100) : NaN;
  }
  let s = String(input ?? '').trim();
  if (!s) return NaN;
  s = s.replace(/[^\d.,]/g, '');
  if (!/\d/.test(s)) return NaN;

  const lastDot = s.lastIndexOf('.');
  const lastComma = s.lastIndexOf(',');
  let decimalSep = null;
  if (lastDot > -1 && lastComma > -1) {
    decimalSep = lastDot > lastComma ? '.' : ',';
  } else if (lastComma > -1) {
    // "12,5" or "12,50" is a decimal comma; "1,250" is a thousands separator.
    const groups = s.split(',');
    const tail = groups[groups.length - 1];
    decimalSep = groups.length === 2 && tail.length !== 3 ? ',' : null;
  } else if (lastDot > -1) {
    const groups = s.split('.');
    const tail = groups[groups.length - 1];
    decimalSep = groups.length === 2 || tail.length !== 3 ? '.' : null;
  }

  let intPart = s;
  let fracPart = '';
  if (decimalSep) {
    const i = s.lastIndexOf(decimalSep);
    intPart = s.slice(0, i);
    fracPart = s.slice(i + 1);
  }
  intPart = intPart.replace(/[.,]/g, '') || '0';
  fracPart = fracPart.replace(/[.,]/g, '');

  // Round half-up to two decimals using the digits, not floats.
  const padded = (fracPart + '000').slice(0, 3);
  let cents = Number(padded.slice(0, 2));
  if (Number(padded[2]) >= 5) cents += 1;
  const whole = Number(intPart);
  if (!Number.isFinite(whole)) return NaN;
  return whole * 100 + cents;
}

/** Cents to a plain editable string, e.g. 123456 -> "1234.56". */
export function centsToInput(cents, currency = 'USD') {
  const decimals = currencyDecimals(currency);
  const value = (Number(cents) || 0) / 100;
  return decimals === 0 && Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.00$/, '');
}

/** Plain decimal string for exports: 123456 -> "1234.56". */
export function centsToDecimal(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

export const CURRENCIES = [
  ['USD', 'US Dollar'],
  ['EUR', 'Euro'],
  ['GBP', 'British Pound'],
  ['CAD', 'Canadian Dollar'],
  ['AUD', 'Australian Dollar'],
  ['NZD', 'New Zealand Dollar'],
  ['JPY', 'Japanese Yen'],
  ['CNY', 'Chinese Yuan'],
  ['INR', 'Indian Rupee'],
  ['KRW', 'South Korean Won'],
  ['SGD', 'Singapore Dollar'],
  ['HKD', 'Hong Kong Dollar'],
  ['PHP', 'Philippine Peso'],
  ['IDR', 'Indonesian Rupiah'],
  ['THB', 'Thai Baht'],
  ['CHF', 'Swiss Franc'],
  ['SEK', 'Swedish Krona'],
  ['NOK', 'Norwegian Krone'],
  ['DKK', 'Danish Krone'],
  ['PLN', 'Polish Zloty'],
  ['CZK', 'Czech Koruna'],
  ['TRY', 'Turkish Lira'],
  ['ILS', 'Israeli New Shekel'],
  ['AED', 'UAE Dirham'],
  ['SAR', 'Saudi Riyal'],
  ['ZAR', 'South African Rand'],
  ['NGN', 'Nigerian Naira'],
  ['KES', 'Kenyan Shilling'],
  ['EGP', 'Egyptian Pound'],
  ['MXN', 'Mexican Peso'],
  ['BRL', 'Brazilian Real'],
  ['ARS', 'Argentine Peso'],
  ['CLP', 'Chilean Peso'],
  ['COP', 'Colombian Peso'],
];

const REGION_CURRENCY = {
  US: 'USD', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', JP: 'JPY', CN: 'CNY', IN: 'INR',
  KR: 'KRW', SG: 'SGD', HK: 'HKD', PH: 'PHP', ID: 'IDR', TH: 'THB', CH: 'CHF', SE: 'SEK',
  NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', TR: 'TRY', IL: 'ILS', AE: 'AED', SA: 'SAR',
  ZA: 'ZAR', NG: 'NGN', KE: 'KES', EG: 'EGP', MX: 'MXN', BR: 'BRL', AR: 'ARS', CL: 'CLP',
  CO: 'COP', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR',
  IE: 'EUR', PT: 'EUR', FI: 'EUR', GR: 'EUR', SK: 'EUR', SI: 'EUR', LU: 'EUR', EE: 'EUR',
  LV: 'EUR', LT: 'EUR', HR: 'EUR', MT: 'EUR', CY: 'EUR',
};

/** Best guess at a currency from a BCP 47 locale such as "en-GB". */
export function guessCurrency(locale = 'en-US') {
  const match = /[-_]([A-Za-z]{2})\b/.exec(String(locale));
  return (match && REGION_CURRENCY[match[1].toUpperCase()]) || 'USD';
}
