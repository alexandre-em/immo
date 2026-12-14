export const PROD_API_BASE_URL = 'https://api.carnet-immo.alexandre-em.fr';
export const LOCAL_API_BASE_URL = 'http://localhost:3000';

/**
 * Résout l'URL de base de l'API en supprimant un éventuel slash final.
 */
export function resolveDefaultApiBaseUrl(override?: string): string {
  const candidate = override?.trim() || PROD_API_BASE_URL;
  return candidate.replace(/\/+$/, '');
}
