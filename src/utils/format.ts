import { Property } from '../types/property';

export function formatPrice(
  price: number,
  transaction: Property['transaction'],
): string {
  const amount = price.toLocaleString('fr-FR');
  return transaction === 'buy' ? `${amount} €` : `${amount} €/mois`;
}

export function formatPricePerM2(price: number, surface: number): number {
  return surface > 0 ? Math.round(price / surface) : 0;
}

export function parseDigits(value: string): number {
  return Number(value.replace(/[^0-9]/g, ''));
}
