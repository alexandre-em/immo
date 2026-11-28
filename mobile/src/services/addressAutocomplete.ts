export interface AddressSuggestion {
  id: string;
  label: string;
  street: string;
  postalCode: string;
  city: string;
  latitude: number;
  longitude: number;
}

interface BanFeature {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    id?: string;
    label?: string;
    name?: string;
    postcode?: string;
    city?: string;
  };
}

interface BanResponse {
  features?: BanFeature[];
}

const BAN_ENDPOINT = 'https://api-adresse.data.gouv.fr/search/';

/**
 * Recherche d'adresses via l'API Base Adresse Nationale (BAN) sans clé API.
 * Retourne adresse, code postal, ville et coordonnées GPS (latitude / longitude).
 */
export async function searchAddressSuggestions(
  query: string,
  limit = 5,
): Promise<AddressSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) {
    return [];
  }

  const url = `${BAN_ENDPOINT}?q=${encodeURIComponent(trimmed)}&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erreur autocomplétion adresse (${response.status})`);
  }

  const data = (await response.json()) as BanResponse;
  const features = data.features ?? [];

  return features
    .filter(
      feature =>
        Boolean(feature.properties?.label) &&
        Array.isArray(feature.geometry?.coordinates) &&
        feature.geometry!.coordinates!.length >= 2,
    )
    .map((feature, index) => {
      const props = feature.properties!;
      const [longitude, latitude] = feature.geometry!.coordinates!;
      return {
        id: props.id ?? `${props.label}-${index}`,
        label: props.label!,
        street: props.name ?? props.label!,
        postalCode: props.postcode ?? '',
        city: props.city ?? '',
        latitude,
        longitude,
      };
    });
}
