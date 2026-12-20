import type { Currency } from '@/context/SettingsContext';

export const BAM_PER_EUR = 1.95583;

export function convertFromBam(amount: number, currency: Currency): number {
  return currency === 'EUR' ? amount / BAM_PER_EUR : amount;
}

export function convertToBam(amount: number, currency: Currency): number {
  return currency === 'EUR' ? amount * BAM_PER_EUR : amount;
}

export function currencyLabel(currency: Currency): string {
  return currency === 'EUR' ? 'EUR' : 'KM';
}

export function formatCurrency(amountInBam: number, currency: Currency): string {
  const value = convertFromBam(amountInBam, currency).toFixed(2);
  return currency === 'EUR' ? `€${value}` : `${value} KM`;
}
