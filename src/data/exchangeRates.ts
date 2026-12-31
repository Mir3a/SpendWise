export const EXCHANGE_RATES_URL = 'https://api.frankfurter.dev/v2/rates?base=EUR&quotes=BAM,USD,GBP,CHF';

export const RATE_CURRENCIES = ['BAM', 'USD', 'GBP', 'CHF'] as const;
export type RateCurrency = (typeof RATE_CURRENCIES)[number];
export type ExchangeRate = { date: string; base: 'EUR'; quote: RateCurrency; rate: number };

export async function fetchExchangeRates(signal?: AbortSignal): Promise<ExchangeRate[]> {
  const response = await fetch(EXCHANGE_RATES_URL, { signal });
  if (!response.ok) throw new Error(`Exchange rate request failed (${response.status}).`);
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) throw new Error('Invalid exchange rate response.');

  const rates: ExchangeRate[] = [];
  for (const code of RATE_CURRENCIES) {
    const row = payload.find((item: unknown) =>
      typeof item === 'object' && item !== null && 'quote' in item && item.quote === code
    );
    if (!row || row.base !== 'EUR' || typeof row.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
      typeof row.rate !== 'number' || !Number.isFinite(row.rate) || row.rate <= 0) {
      throw new Error(`Missing or invalid exchange rate for ${code}.`);
    }
    rates.push({ base: 'EUR', quote: code, date: row.date, rate: row.rate });
  }
  return rates;
}
