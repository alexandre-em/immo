import type { PropertyKind } from '../types/property';

export interface DvfMarketSummary {
  medianPricePerSqm: number;
  sampleCount: number;
  radiusMeters: number;
  cityCode?: string;
  communeName?: string;
}

interface ReverseBanResponse {
  features?: Array<{
    properties?: {
      citycode?: string;
    };
  }>;
}

interface FoncierDataCommuneResponse {
  code_insee?: string;
  nom?: string;
  prix_m2_median?: number | null;
  prix_m2_median_appartement?: number | null;
  prix_m2_median_maison?: number | null;
  ventes_annee_reference?: number;
  derniers_12_mois?: {
    ventes?: number;
    prix_m2_median?: number | null;
    prix_m2_median_appartement?: number | null;
    prix_m2_median_maison?: number | null;
  };
}

const BAN_REVERSE_ENDPOINT = 'https://api-adresse.data.gouv.fr/reverse/';
const FONCIERDATA_COMMUNE_ENDPOINT = 'https://foncierdata.fr/api/v1/commune';

async function resolveCityCode(
  latitude: number,
  longitude: number,
): Promise<string | null> {
  const url = `${BAN_REVERSE_ENDPOINT}?lon=${longitude}&lat=${latitude}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erreur géocodage inverse BAN (${response.status})`);
  }
  const data = (await response.json()) as ReverseBanResponse;
  return data.features?.[0]?.properties?.citycode ?? null;
}

function pickMedianPrice(
  data: FoncierDataCommuneResponse,
  kind?: PropertyKind,
): number | null {
  const recent = data.derniers_12_mois;
  if (kind === 'apartment') {
    return (
      recent?.prix_m2_median_appartement ??
      data.prix_m2_median_appartement ??
      recent?.prix_m2_median ??
      data.prix_m2_median ??
      null
    );
  }
  if (kind === 'house') {
    return (
      recent?.prix_m2_median_maison ??
      data.prix_m2_median_maison ??
      recent?.prix_m2_median ??
      data.prix_m2_median ??
      null
    );
  }
  return recent?.prix_m2_median ?? data.prix_m2_median ?? null;
}

/**
 * Récupère le prix médian au m² DVF de la commune associée aux coordonnées GPS
 * via BAN reverse geocoding + FoncierData (données DVF DGFiP).
 */
export async function fetchDvfMarketSummary(
  latitude: number,
  longitude: number,
  radiusMeters = 500,
  kind?: PropertyKind,
): Promise<DvfMarketSummary | null> {
  const cityCode = await resolveCityCode(latitude, longitude);
  if (!cityCode) {
    return null;
  }

  const response = await fetch(
    `${FONCIERDATA_COMMUNE_ENDPOINT}/${encodeURIComponent(cityCode)}.json`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Erreur DVF (${response.status})`);
  }

  const data = (await response.json()) as FoncierDataCommuneResponse;
  const median = pickMedianPrice(data, kind);
  if (typeof median !== 'number' || median <= 0) {
    return null;
  }

  const sampleCount =
    data.derniers_12_mois?.ventes ?? data.ventes_annee_reference ?? 0;

  return {
    medianPricePerSqm: Math.round(median),
    sampleCount,
    radiusMeters,
    cityCode: data.code_insee ?? cityCode,
    communeName: data.nom,
  };
}
