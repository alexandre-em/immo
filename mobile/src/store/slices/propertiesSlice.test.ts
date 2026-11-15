import * as apiClient from '../../services/apiClient';
import type { Property } from '../../types/property';
import { createAppStore } from '../index';
import {
  createPropertyThunk,
  deletePropertyThunk,
  fetchPropertyByIdThunk,
  resetPropertyRequestStatus,
  selectAllProperties,
  selectIsPropertyRequestPending,
  selectProperty,
  selectPropertyById,
  selectPropertyRequestError,
  selectPropertyRequestStatus,
  selectSelectedProperty,
  updatePropertyThunk,
} from './propertiesSlice';

const mockProperty: Property = {
  id: 'prop-1',
  title: 'T3 lumineux Bastille',
  city: 'Paris 11e',
  price: 540000,
  surface: 64,
  rooms: 3,
  status: 'to_visit',
  dpe: 'C',
  tags: ['Balcon'],
  photos: [],
  documents: [],
};

describe('propertiesSlice', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('tracks pending and succeeded status for createPropertyThunk', async () => {
    let resolveRequest!: (value: Property) => void;
    jest.spyOn(apiClient, 'apiRequest').mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveRequest = resolve;
        }),
    );

    const store = createAppStore();
    expect(store.getState().properties.requests.create.status).toBe('idle');

    const promise = store.dispatch(
      createPropertyThunk({ title: 'T3 lumineux Bastille' }),
    );
    expect(selectPropertyRequestStatus(store.getState(), 'create')).toBe(
      'pending',
    );
    expect(selectIsPropertyRequestPending(store.getState(), 'create')).toBe(
      true,
    );

    resolveRequest(mockProperty);
    await promise;

    expect(store.getState().properties.requests.create).toEqual({
      status: 'succeeded',
      error: null,
    });
    expect(selectPropertyById(store.getState(), 'prop-1')).toEqual(
      mockProperty,
    );
    expect(selectAllProperties(store.getState())).toEqual([mockProperty]);
  });

  it('tracks failed status and error message on rejected thunk', async () => {
    jest
      .spyOn(apiClient, 'apiRequest')
      .mockRejectedValueOnce(new Error('Bien introuvable'));

    const store = createAppStore();
    await store.dispatch(fetchPropertyByIdThunk('missing-id'));

    expect(selectPropertyRequestStatus(store.getState(), 'fetchById')).toBe(
      'failed',
    );
    expect(selectPropertyRequestError(store.getState(), 'fetchById')).toBe(
      'Bien introuvable',
    );
  });

  it('updates and deletes a property and resets request status', async () => {
    jest
      .spyOn(apiClient, 'apiRequest')
      .mockResolvedValueOnce(mockProperty)
      .mockResolvedValueOnce({ ...mockProperty, status: 'visited' })
      .mockResolvedValueOnce(undefined);

    const store = createAppStore();
    await store.dispatch(fetchPropertyByIdThunk('prop-1'));
    store.dispatch(selectProperty('prop-1'));
    expect(selectSelectedProperty(store.getState())).toEqual(mockProperty);

    await store.dispatch(
      updatePropertyThunk({
        propertyId: 'prop-1',
        data: { status: 'visited' },
      }),
    );
    expect(store.getState().properties.items['prop-1'].status).toBe('visited');
    expect(store.getState().properties.requests.update.status).toBe(
      'succeeded',
    );

    await store.dispatch(deletePropertyThunk('prop-1'));
    expect(store.getState().properties.items['prop-1']).toBeUndefined();
    expect(store.getState().properties.selectedId).toBeNull();
    expect(store.getState().properties.requests.remove.status).toBe(
      'succeeded',
    );

    store.dispatch(resetPropertyRequestStatus('remove'));
    expect(store.getState().properties.requests.remove.status).toBe('idle');
  });
});
