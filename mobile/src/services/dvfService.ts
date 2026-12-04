export interface DvfMarketSummary {
  medianPricePerSqm: number;
  sampleCount: number;
  radiusMeters: number;
}

interface DvfMutation {
  valeur_fonciere?: number;
  surface_reelle_bati?: number;
  type_local?: string;
}

interface DvfResponse {
  resultats?: DvfMutation[];
}

const DVF_ENDPOINT = 'https://api.cquest.org/dvf';

/**
 * Récupère les transactions DVF publiques autour de (latitude, longitude)
 * et calcule le prix médian au m² du secteur.
 */
export async function fetchDvfMarketSummary(
  latitude: number,
  longitude: number,
  radiusMeters = 500,
): Promise<DvfMarketSummary | null> {
  const url = `${DVF_ENDPOINT}?lat=${latitude}&lon=${longitude}&dist=${radiusMeters}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erreur DVF (${response.status})`);
  }

  const data = (await response.json()) as DvfResponse;
  const pricesPerSqm = (data.resultats ?? [])
    .filter(
      item =>
        typeof item.valeur_fonciere === 'number' &&
        item.valeur_fonciere > 0 &&
        typeof item.surface_reelle_bati === 'number' &&
        item.surface_reelle_bati >= 10,
    )
    .map(item => item.valeur_fonciere! / item.surface_reelle_bati!)
    .sort((a, b) => a - b);

  if (pricesPerSqm.length === 0) {
    return null;
  }

  const mid = Math.floor(pricesPerSqm.length / 2);
  const median =
    pricesPerSqm.length % 2 === 0
      ? (pricesPerSqm[mid - 1] + pricesPerSqm[mid]) / 2
      : pricesPerSqm[mid];

  return {
    medianPricePerSqm: Math.round(median),
    sampleCount: pricesPerSqm.length,
    radiusMeters,
  };
}
