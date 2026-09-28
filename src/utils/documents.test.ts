import { buildDocumentChecklist, groupDocumentsByCategory } from './documents';

describe('buildDocumentChecklist', () => {
  it('includes condo documents for an apartment purchase', () => {
    const docs = buildDocumentChecklist('apartment', 'buy');
    const categories = docs.map(d => d.category);
    expect(categories).toContain('condo');
    expect(categories.filter(c => c === 'condo')).toHaveLength(2);
    expect(docs.every(d => d.status === 'missing')).toBe(true);
  });

  it('excludes condo documents for a house', () => {
    const docs = buildDocumentChecklist('house', 'buy');
    expect(docs.some(d => d.category === 'condo')).toBe(false);
  });

  it('asks for taxe foncière when buying, not when renting', () => {
    const buyDocs = buildDocumentChecklist('apartment', 'buy');
    const rentDocs = buildDocumentChecklist('apartment', 'rent');
    expect(buyDocs.some(d => d.label === 'Taxe foncière')).toBe(true);
    expect(rentDocs.some(d => d.label === 'Taxe foncière')).toBe(false);
    expect(
      rentDocs.some(d => d.label === 'Dernières quittances de loyer'),
    ).toBe(true);
  });

  it('always asks for the energy documents regardless of kind/transaction', () => {
    const docs = buildDocumentChecklist('house', 'rent');
    const energyLabels = docs
      .filter(d => d.category === 'energy')
      .map(d => d.label);
    expect(energyLabels).toEqual(
      expect.arrayContaining([
        'DPE',
        'Factures de chauffage (12 mois)',
        "Factures d'eau (12 mois)",
      ]),
    );
  });

  it('gives every document a unique id', () => {
    const docs = buildDocumentChecklist('apartment', 'buy');
    expect(new Set(docs.map(d => d.id)).size).toBe(docs.length);
  });
});

describe('groupDocumentsByCategory', () => {
  it('groups documents by their category, preserving order within each group', () => {
    const docs = buildDocumentChecklist('apartment', 'buy');
    const grouped = groupDocumentsByCategory(docs);
    expect(Object.keys(grouped).sort()).toEqual(['condo', 'energy', 'tax']);
    expect(grouped.condo).toHaveLength(2);
  });

  it('returns an empty object for an empty list', () => {
    expect(groupDocumentsByCategory([])).toEqual({});
  });
});
