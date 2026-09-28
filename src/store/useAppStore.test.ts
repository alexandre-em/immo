import { FREE_TIER_LIMIT, useAppStore } from './useAppStore';

const initialState = useAppStore.getState();

beforeEach(() => {
  useAppStore.setState(initialState, true);
});

const baseInput = {
  address: '1 rue Test',
  kind: 'apartment' as const,
  transaction: 'buy' as const,
  price: 200000,
  surface: 50,
  rooms: 2,
};

describe('canAddProperty / freemium gate', () => {
  it('allows adding while under the free tier limit', () => {
    useAppStore.setState({ properties: [], isPremium: false });
    expect(useAppStore.getState().canAddProperty()).toBe(true);
  });

  it('blocks adding once the free tier limit is reached', () => {
    const properties = Array.from({ length: FREE_TIER_LIMIT }, (_, i) => ({
      ...useAppStore.getState().addProperty(baseInput),
      id: `seed-${i}`,
    }));
    useAppStore.setState({ properties, isPremium: false });
    expect(useAppStore.getState().canAddProperty()).toBe(false);
  });

  it('allows adding past the limit when premium', () => {
    const properties = Array.from({ length: FREE_TIER_LIMIT }, (_, i) => ({
      ...useAppStore.getState().addProperty(baseInput),
      id: `seed-${i}`,
    }));
    useAppStore.setState({ properties, isPremium: true });
    expect(useAppStore.getState().canAddProperty()).toBe(true);
  });
});

describe('addProperty', () => {
  it('appends a new property with a generated document checklist and to_visit status', () => {
    const before = useAppStore.getState().properties.length;
    const created = useAppStore.getState().addProperty(baseInput);

    expect(useAppStore.getState().properties).toHaveLength(before + 1);
    expect(created.status).toBe('to_visit');
    expect(created.documents.length).toBeGreaterThan(0);
  });
});

describe('moveRank', () => {
  it('swaps manualRank with the adjacent property and is reflected in read order', () => {
    useAppStore.setState({
      properties: [
        {
          ...useAppStore.getState().addProperty(baseInput),
          id: 'a',
          manualRank: 0,
        },
        {
          ...useAppStore.getState().addProperty(baseInput),
          id: 'b',
          manualRank: 1,
        },
      ],
    });

    useAppStore.getState().moveRank('a', 1);

    const byId = Object.fromEntries(
      useAppStore.getState().properties.map(p => [p.id, p.manualRank]),
    );
    expect(byId.a).toBe(1);
    expect(byId.b).toBe(0);
  });

  it('does nothing when moving past either end of the list', () => {
    useAppStore.setState({
      properties: [
        {
          ...useAppStore.getState().addProperty(baseInput),
          id: 'only',
          manualRank: 0,
        },
      ],
    });

    useAppStore.getState().moveRank('only', -1);
    useAppStore.getState().moveRank('only', 1);

    expect(useAppStore.getState().properties[0].manualRank).toBe(0);
  });
});

describe('importDocument', () => {
  it('marks the document received and stores the local file uri', () => {
    const property = useAppStore.getState().addProperty(baseInput);
    useAppStore.setState({ properties: [property] });
    const documentId = property.documents[0].id;

    useAppStore
      .getState()
      .importDocument(property.id, documentId, 'file:///doc.pdf');

    const updated = useAppStore.getState().properties[0].documents[0];
    expect(updated.status).toBe('received');
    expect(updated.localFileUri).toBe('file:///doc.pdf');
  });
});

describe('tags', () => {
  it('adds and removes a tag', () => {
    const property = useAppStore.getState().addProperty(baseInput);
    useAppStore.setState({ properties: [property] });

    useAppStore.getState().addTag(property.id, 'Lumineux', 'positive');
    const withTag = useAppStore.getState().properties[0];
    expect(withTag.tags).toHaveLength(1);

    useAppStore.getState().removeTag(property.id, withTag.tags[0].id);
    expect(useAppStore.getState().properties[0].tags).toHaveLength(0);
  });
});

describe('budget', () => {
  it('merges partial updates without clearing other fields', () => {
    useAppStore.setState({ budget: { idealBuy: 200000, maxBuy: 250000 } });
    useAppStore.getState().setBudget({ idealRent: 900 });
    expect(useAppStore.getState().budget).toEqual({
      idealBuy: 200000,
      maxBuy: 250000,
      idealRent: 900,
    });
  });
});
