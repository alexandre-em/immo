import { Property } from '../types/property';
import { generateId } from '../utils/id';

function amenities(): Property['amenities'] {
  return [
    { type: 'shop', label: 'Commerces', walkMinutes: 4 },
    { type: 'school', label: 'École primaire', walkMinutes: 6 },
    { type: 'townhall', label: 'Mairie', walkMinutes: 12 },
    { type: 'gym', label: 'Salle de sport', walkMinutes: 3 },
    { type: 'transit', label: 'Métro Foch — ligne A', walkMinutes: 5 },
  ];
}

export function buildSeedProperties(): Property[] {
  const now = Date.now();

  return [
    {
      id: generateId('prop'),
      syncStatus: 'synced',
      address: '12 rue des Lilas, Lyon 6e',
      kind: 'apartment',
      transaction: 'buy',
      price: 285000,
      surface: 62,
      rooms: 3,
      floor: 2,
      chargesMonthly: 180,
      dpe: 'C',
      status: 'visited',
      manualRank: 1,
      notes: 'Cuisine refaite en 2022, bel espace lumineux côté cour.',
      tags: [
        { id: generateId('tag'), label: 'Lumineux', sentiment: 'positive' },
        {
          id: generateId('tag'),
          label: 'Cuisine récente',
          sentiment: 'positive',
        },
        { id: generateId('tag'), label: 'Bruit rue', sentiment: 'negative' },
      ],
      photos: [],
      amenities: amenities(),
      documents: [
        {
          id: generateId('doc'),
          category: 'condo',
          label: "PV d'AG 2025 et 2024",
          status: 'received',
        },
        {
          id: generateId('doc'),
          category: 'condo',
          label: "PV d'AG 2023",
          status: 'requested',
        },
        {
          id: generateId('doc'),
          category: 'condo',
          label: 'Diagnostic technique global (DTG)',
          status: 'missing',
        },
        {
          id: generateId('doc'),
          category: 'tax',
          label: 'Taxe foncière 2025',
          status: 'received',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: 'DPE',
          status: 'received',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: 'Factures de chauffage (12 mois)',
          status: 'missing',
        },
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 6,
    },
    {
      id: generateId('prop'),
      syncStatus: 'synced',
      address: '5 impasse du Parc, Villeurbanne',
      kind: 'house',
      transaction: 'buy',
      price: 410000,
      surface: 98,
      rooms: 4,
      chargesMonthly: 0,
      dpe: 'B',
      status: 'negotiating',
      manualRank: 0,
      notes: '',
      tags: [],
      photos: [],
      amenities: amenities(),
      documents: [
        {
          id: generateId('doc'),
          category: 'tax',
          label: 'Taxe foncière 2025',
          status: 'received',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: 'DPE',
          status: 'received',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: 'Factures de chauffage (12 mois)',
          status: 'received',
        },
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 14,
    },
    {
      id: generateId('prop'),
      syncStatus: 'synced',
      address: '48 avenue Foch, Lyon 3e',
      kind: 'apartment',
      transaction: 'rent',
      price: 920,
      surface: 45,
      rooms: 2,
      floor: 4,
      chargesMonthly: 65,
      dpe: 'D',
      status: 'to_visit',
      manualRank: 2,
      notes: '',
      tags: [],
      photos: [],
      amenities: amenities(),
      documents: [
        {
          id: generateId('doc'),
          category: 'condo',
          label: "3 derniers PV d'assemblée générale",
          status: 'missing',
        },
        {
          id: generateId('doc'),
          category: 'condo',
          label: 'Diagnostic technique global (DTG)',
          status: 'missing',
        },
        {
          id: generateId('doc'),
          category: 'tax',
          label: 'Dernières quittances de loyer',
          status: 'missing',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: 'DPE',
          status: 'received',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: 'Factures de chauffage (12 mois)',
          status: 'missing',
        },
        {
          id: generateId('doc'),
          category: 'energy',
          label: "Factures d'eau (12 mois)",
          status: 'missing',
        },
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
    },
  ];
}
