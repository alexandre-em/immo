import { processQueue } from './processQueue';
import { QueuedMutation } from './types';
import { Property } from '../types/property';
import { ApiError, NetworkError } from '../services/api/client';
import * as propertiesApi from '../services/api/properties';

jest.mock('../services/api/properties');

const api = propertiesApi as jest.Mocked<typeof propertiesApi>;

function makeProperty(overrides: Partial<Property> = {}): Property {
  return {
    id: 'local-1',
    syncStatus: 'pending',
    address: '1 rue Test',
    kind: 'apartment',
    transaction: 'buy',
    price: 200000,
    surface: 50,
    rooms: 2,
    status: 'to_visit',
    manualRank: 0,
    documents: [],
    amenities: [],
    photos: [],
    notes: '',
    tags: [],
    createdAt: 0,
    ...overrides,
  };
}

const createMutation = (propertyId: string): QueuedMutation => ({
  id: 'q1',
  propertyId,
  type: 'create',
  payload: {
    address: '1 rue Test',
    kind: 'apartment',
    transaction: 'buy',
    price: 200000,
    surface: 50,
    rooms: 2,
  },
});

beforeEach(() => {
  jest.resetAllMocks();
});

describe('processQueue — create', () => {
  it('creates the property, resolves serverId, marks synced, removes the item', async () => {
    api.createProperty.mockResolvedValue({ id: 'server-1' } as never);
    const property = makeProperty();

    const result = await processQueue(
      [createMutation(property.id)],
      [property],
    );

    expect(result.removedItemIds).toEqual(['q1']);
    expect(result.propertyPatches).toEqual([
      {
        localId: 'local-1',
        serverId: 'server-1',
        syncStatus: 'synced',
        syncError: undefined,
      },
    ]);
  });

  it('leaves a network failure queued as pending, no serverId', async () => {
    api.createProperty.mockRejectedValue(new NetworkError());
    const property = makeProperty();

    const result = await processQueue(
      [createMutation(property.id)],
      [property],
    );

    expect(result.removedItemIds).toEqual([]);
    expect(result.propertyPatches).toEqual([
      {
        localId: 'local-1',
        serverId: undefined,
        syncStatus: 'pending',
        syncError: undefined,
      },
    ]);
  });

  it('marks a server rejection as error and drops the item (no retry loop)', async () => {
    api.createProperty.mockRejectedValue(
      new ApiError(400, { message: 'invalid' }),
    );
    const property = makeProperty();

    const result = await processQueue(
      [createMutation(property.id)],
      [property],
    );

    expect(result.removedItemIds).toEqual(['q1']);
    expect(result.propertyPatches).toEqual([
      {
        localId: 'local-1',
        serverId: undefined,
        syncStatus: 'error',
        syncError: 'invalid',
      },
    ]);
  });
});

describe('processQueue — causal ordering', () => {
  it('does not sync an update until the property has a serverId, even if create is still pending', async () => {
    const property = makeProperty({ status: 'visited' });
    const queue: QueuedMutation[] = [
      createMutation(property.id),
      {
        id: 'q2',
        propertyId: property.id,
        type: 'update',
        payload: { status: 'visited' },
      },
    ];
    api.createProperty.mockRejectedValue(new NetworkError());

    const result = await processQueue(queue, [property]);

    expect(api.updateProperty).not.toHaveBeenCalled();
    expect(result.removedItemIds).toEqual([]);
    expect(
      result.propertyPatches.find(p => p.localId === property.id)?.syncStatus,
    ).toBe('pending');
  });

  it('syncs the update once create has succeeded, using the freshly resolved serverId', async () => {
    const property = makeProperty();
    const queue: QueuedMutation[] = [
      createMutation(property.id),
      {
        id: 'q2',
        propertyId: property.id,
        type: 'update',
        payload: { status: 'visited' },
      },
    ];
    api.createProperty.mockResolvedValue({ id: 'server-1' } as never);
    api.updateProperty.mockResolvedValue({} as never);

    const result = await processQueue(queue, [property]);

    expect(api.updateProperty).toHaveBeenCalledWith('server-1', {
      status: 'visited',
    });
    expect(result.removedItemIds.sort()).toEqual(['q1', 'q2']);
    expect(
      result.propertyPatches.find(p => p.localId === property.id)?.syncStatus,
    ).toBe('synced');
  });

  it('is gated even when the update item appears before create in the array', async () => {
    const property = makeProperty();
    const queue: QueuedMutation[] = [
      {
        id: 'q2',
        propertyId: property.id,
        type: 'update',
        payload: { status: 'visited' },
      },
      createMutation(property.id),
    ];
    api.createProperty.mockResolvedValue({ id: 'server-1' } as never);

    const result = await processQueue(queue, [property]);

    // q2 was skipped this pass (create hadn't resolved yet when it was visited).
    expect(api.updateProperty).not.toHaveBeenCalled();
    expect(result.removedItemIds).toEqual(['q1']);
  });
});

describe('processQueue — already-synced property', () => {
  it('targets the existing serverId directly for a property that already has one', async () => {
    const property = makeProperty({
      serverId: 'server-9',
      syncStatus: 'synced',
    });
    api.softDeleteProperty.mockResolvedValue(undefined);

    const result = await processQueue(
      [{ id: 'q1', propertyId: property.id, type: 'soft-delete' }],
      [property],
    );

    expect(api.softDeleteProperty).toHaveBeenCalledWith('server-9');
    expect(result.removedItemIds).toEqual(['q1']);
    expect(result.propertyPatches).toEqual([
      {
        localId: 'local-1',
        serverId: undefined,
        syncStatus: 'synced',
        syncError: undefined,
      },
    ]);
  });
});

describe('processQueue — document and photo uploads', () => {
  it('uploads a document with its category/label/file and marks synced', async () => {
    const property = makeProperty({ serverId: 'server-9' });
    api.uploadPropertyDocument.mockResolvedValue({} as never);

    const result = await processQueue(
      [
        {
          id: 'q1',
          propertyId: property.id,
          type: 'document',
          category: 'energy',
          label: 'DPE',
          fileUri: 'file:///dpe.pdf',
          mimeType: 'application/pdf',
        },
      ],
      [property],
    );

    expect(api.uploadPropertyDocument).toHaveBeenCalledWith('server-9', {
      category: 'energy',
      label: 'DPE',
      fileUri: 'file:///dpe.pdf',
      mimeType: 'application/pdf',
    });
    expect(result.removedItemIds).toEqual(['q1']);
  });

  it('uploads a photo and marks synced', async () => {
    const property = makeProperty({ serverId: 'server-9' });
    api.uploadPropertyPhoto.mockResolvedValue({} as never);

    const result = await processQueue(
      [
        {
          id: 'q1',
          propertyId: property.id,
          type: 'photo',
          fileUri: 'file:///photo.jpg',
          mimeType: 'image/jpeg',
        },
      ],
      [property],
    );

    expect(api.uploadPropertyPhoto).toHaveBeenCalledWith('server-9', {
      fileUri: 'file:///photo.jpg',
      mimeType: 'image/jpeg',
    });
    expect(result.removedItemIds).toEqual(['q1']);
  });
});

describe('processQueue — orphaned items', () => {
  it('drops an item whose property no longer exists locally, without patching anything', async () => {
    const result = await processQueue([createMutation('ghost')], []);

    expect(result.removedItemIds).toEqual(['q1']);
    expect(result.propertyPatches).toEqual([]);
    expect(api.createProperty).not.toHaveBeenCalled();
  });
});

describe('processQueue — mixed outcomes for the same property in one pass', () => {
  it('keeps serverId from a successful create even if a later item for the same property errors', async () => {
    const property = makeProperty();
    api.createProperty.mockResolvedValue({ id: 'server-1' } as never);
    api.updateProperty.mockRejectedValue(
      new ApiError(400, { message: 'bad status' }),
    );

    const result = await processQueue(
      [
        createMutation(property.id),
        {
          id: 'q2',
          propertyId: property.id,
          type: 'update',
          payload: { status: 'visited' },
        },
      ],
      [property],
    );

    const patch = result.propertyPatches.find(p => p.localId === property.id);
    expect(patch?.serverId).toBe('server-1');
    expect(patch?.syncStatus).toBe('error');
    expect(patch?.syncError).toBe('bad status');
  });
});
