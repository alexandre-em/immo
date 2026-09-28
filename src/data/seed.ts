import {Property} from '../types/property';
import {generateId} from '../utils/id';

function amenities(): Property['amenities'] {
  return [
    {type: 'commerce', label: 'Commerces', walkMinutes: 4},
    {type: 'ecole', label: 'École primaire', walkMinutes: 6},
    {type: 'mairie', label: 'Mairie', walkMinutes: 12},
    {type: 'sport', label: 'Salle de sport', walkMinutes: 3},
    {type: 'transport', label: 'Métro Foch — ligne A', walkMinutes: 5},
  ];
}

export function buildSeedProperties(): Property[] {
  const now = Date.now();

  return [
    {
      id: generateId('prop'),
      address: '12 rue des Lilas, Lyon 6e',
      kind: 'appartement',
      transaction: 'achat',
      price: 285000,
      surface: 62,
      rooms: 3,
      floor: 2,
      chargesMonthly: 180,
      dpe: 'C',
      status: 'visite',
      manualRank: 1,
      notes: 'Cuisine refaite en 2022, bel espace lumineux côté cour.',
      tags: [
        {id: generateId('tag'), label: 'Lumineux', sentiment: 'positif'},
        {id: generateId('tag'), label: 'Cuisine récente', sentiment: 'positif'},
        {id: generateId('tag'), label: 'Bruit rue', sentiment: 'negatif'},
      ],
      photos: [],
      amenities: amenities(),
      documents: [
        {id: generateId('doc'), category: 'copro', label: "PV d'AG 2025 et 2024", status: 'recu'},
        {id: generateId('doc'), category: 'copro', label: "PV d'AG 2023", status: 'demande'},
        {id: generateId('doc'), category: 'copro', label: 'Diagnostic technique global (DTG)', status: 'manquant'},
        {id: generateId('doc'), category: 'fiscal', label: 'Taxe foncière 2025', status: 'recu'},
        {id: generateId('doc'), category: 'energie', label: 'DPE', status: 'recu'},
        {id: generateId('doc'), category: 'energie', label: 'Factures de chauffage (12 mois)', status: 'manquant'},
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 6,
    },
    {
      id: generateId('prop'),
      address: '5 impasse du Parc, Villeurbanne',
      kind: 'maison',
      transaction: 'achat',
      price: 410000,
      surface: 98,
      rooms: 4,
      chargesMonthly: 0,
      dpe: 'B',
      status: 'negociation',
      manualRank: 0,
      notes: '',
      tags: [],
      photos: [],
      amenities: amenities(),
      documents: [
        {id: generateId('doc'), category: 'fiscal', label: 'Taxe foncière 2025', status: 'recu'},
        {id: generateId('doc'), category: 'energie', label: 'DPE', status: 'recu'},
        {id: generateId('doc'), category: 'energie', label: 'Factures de chauffage (12 mois)', status: 'recu'},
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 14,
    },
    {
      id: generateId('prop'),
      address: '48 avenue Foch, Lyon 3e',
      kind: 'appartement',
      transaction: 'location',
      price: 920,
      surface: 45,
      rooms: 2,
      floor: 4,
      chargesMonthly: 65,
      dpe: 'D',
      status: 'a_visiter',
      manualRank: 2,
      notes: '',
      tags: [],
      photos: [],
      amenities: amenities(),
      documents: [
        {id: generateId('doc'), category: 'copro', label: "3 derniers PV d'assemblée générale", status: 'manquant'},
        {id: generateId('doc'), category: 'copro', label: 'Diagnostic technique global (DTG)', status: 'manquant'},
        {id: generateId('doc'), category: 'fiscal', label: 'Dernières quittances de loyer', status: 'manquant'},
        {id: generateId('doc'), category: 'energie', label: 'DPE', status: 'recu'},
        {id: generateId('doc'), category: 'energie', label: 'Factures de chauffage (12 mois)', status: 'manquant'},
        {id: generateId('doc'), category: 'energie', label: "Factures d'eau (12 mois)", status: 'manquant'},
      ],
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
    },
  ];
}
