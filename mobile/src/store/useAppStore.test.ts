import { useAppStore } from './useAppStore';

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
      .importDocument(
        property.id,
        documentId,
        'file:///doc.pdf',
        'application/pdf',
      );

    const updated = useAppStore.getState().properties[0].documents[0];
    expect(updated.status).toBe('received');
    expect(updated.localFileUri).toBe('file:///doc.pdf');
  });
});

describe('tags', () => {
  it('adds and removes a tag locally', () => {
    const property = useAppStore.getState().addProperty(baseInput);
    useAppStore.setState({ properties: [property] });

    useAppStore.getState().addTag(property.id, 'Lumineux', 'positive');
    const withTag = useAppStore.getState().properties[0];
    expect(withTag.tags).toHaveLength(1);

    useAppStore.getState().removeTag(property.id, withTag.tags[0].id);
    expect(useAppStore.getState().properties[0].tags).toHaveLength(0);
  });

  it('queues an add-tag mutation for the offline sync outbox', () => {
    const property = useAppStore.getState().addProperty(baseInput);
    useAppStore.setState({ properties: [property], syncQueue: [] });

    useAppStore.getState().addTag(property.id, 'Lumineux', 'positive');

    const localTagId = useAppStore.getState().properties[0].tags[0].id;
    const queued = useAppStore
      .getState()
      .syncQueue.find(item => item.type === 'add-tag');
    expect(queued).toMatchObject({
      propertyId: property.id,
      type: 'add-tag',
      localTagId,
      label: 'Lumineux',
      sentiment: 'positive',
    });
  });

  it('removing an unsynced tag cancels its queued add-tag instead of queuing a remove', () => {
    const property = useAppStore.getState().addProperty(baseInput);
    useAppStore.setState({ properties: [property], syncQueue: [] });
    useAppStore.getState().addTag(property.id, 'Lumineux', 'positive');
    const localTagId = useAppStore.getState().properties[0].tags[0].id;

    useAppStore.getState().removeTag(property.id, localTagId);

    const queue = useAppStore.getState().syncQueue;
    expect(queue.find(item => item.type === 'add-tag')).toBeUndefined();
    expect(queue.find(item => item.type === 'remove-tag')).toBeUndefined();
  });

  it('removing an already-synced tag queues a remove-tag against its server id', () => {
    const property = useAppStore.getState().addProperty(baseInput);
    useAppStore.setState({
      properties: [
        {
          ...property,
          tags: [
            {
              id: 'local-tag-1',
              serverId: 'remote-tag-1',
              label: 'Bruit',
              sentiment: 'negative',
            },
          ],
        },
      ],
      syncQueue: [],
    });

    useAppStore.getState().removeTag(property.id, 'local-tag-1');

    const queue = useAppStore.getState().syncQueue;
    expect(queue).toContainEqual(
      expect.objectContaining({
        propertyId: property.id,
        type: 'remove-tag',
        tagId: 'remote-tag-1',
      }),
    );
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

describe('themeMode', () => {
  it('defaults to system and updates via setThemeMode', () => {
    expect(useAppStore.getState().themeMode).toBe('system');
    useAppStore.getState().setThemeMode('dark');
    expect(useAppStore.getState().themeMode).toBe('dark');
  });
});
