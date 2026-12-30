import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import { apiRequest } from '../../services/apiClient';
import type { DoorFilterCounts } from '../../components/ui/DoorFilterBar';
import type {
  CreatePropertyPayload,
  Property,
  PropertyTagPayload,
  UpdatePropertyPayload,
  UploadDocumentPayload,
  UploadPhotoPayload,
} from '../../types/property';
import {
  createInitialRequestState,
  registerThunkStatus,
  type AsyncRequestState,
  type AsyncStatus,
} from '../asyncStatus';

export type PropertyRequestKey =
  | 'fetchAll'
  | 'create'
  | 'fetchById'
  | 'update'
  | 'remove'
  | 'uploadDocument'
  | 'uploadPhoto'
  | 'addTag'
  | 'removeTag';

export interface PropertiesState {
  items: Record<string, Property>;
  ids: string[];
  selectedId: string | null;
  requests: Record<PropertyRequestKey, AsyncRequestState>;
}

const initialState: PropertiesState = {
  items: {},
  ids: [],
  selectedId: null,
  requests: {
    fetchAll: createInitialRequestState(),
    create: createInitialRequestState(),
    fetchById: createInitialRequestState(),
    update: createInitialRequestState(),
    remove: createInitialRequestState(),
    uploadDocument: createInitialRequestState(),
    uploadPhoto: createInitialRequestState(),
    addTag: createInitialRequestState(),
    removeTag: createInitialRequestState(),
  },
};

export const fetchPropertiesThunk = createAsyncThunk<
  Property[],
  void,
  { rejectValue: string }
>('properties/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const items = await apiRequest<Property[]>('/properties', {
      method: 'GET',
    });
    return items.map(item => ({
      ...item,
      title: item.title ?? item.address ?? 'Bien sans titre',
    }));
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : 'Erreur lors du chargement des biens',
    );
  }
});

export const createPropertyThunk = createAsyncThunk<
  Property,
  CreatePropertyPayload,
  { rejectValue: string }
>('properties/create', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest<Property>('/properties', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Erreur lors de la création',
    );
  }
});

export const fetchPropertyByIdThunk = createAsyncThunk<
  Property,
  string,
  { rejectValue: string }
>('properties/fetchById', async (propertyId, { rejectWithValue }) => {
  try {
    return await apiRequest<Property>(`/properties/${propertyId}`, {
      method: 'GET',
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Erreur lors du chargement',
    );
  }
});

export const updatePropertyThunk = createAsyncThunk<
  Property,
  UpdatePropertyPayload,
  { rejectValue: string }
>('properties/update', async ({ propertyId, data }, { rejectWithValue }) => {
  try {
    return await apiRequest<Property>(`/properties/${propertyId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Erreur lors de la mise à jour',
    );
  }
});

export const deletePropertyThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('properties/remove', async (propertyId, { rejectWithValue }) => {
  try {
    await apiRequest<void>(`/properties/${propertyId}`, {
      method: 'DELETE',
    });
    return propertyId;
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Erreur lors de la suppression',
    );
  }
});

export const uploadPropertyDocumentThunk = createAsyncThunk<
  Property,
  UploadDocumentPayload,
  { rejectValue: string }
>(
  'properties/uploadDocument',
  async (
    { propertyId, category, label, fileUri, mimeType, fileName },
    { rejectWithValue },
  ) => {
    try {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('label', label);
      formData.append('file', {
        uri: fileUri,
        type: mimeType,
        name: fileName,
      } as unknown as Blob);

      return await apiRequest<Property>(`/properties/${propertyId}/documents`, {
        method: 'POST',
        body: formData,
      });
    } catch (err) {
      return rejectWithValue(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'envoi du document",
      );
    }
  },
);

export const uploadPropertyPhotoThunk = createAsyncThunk<
  Property,
  UploadPhotoPayload,
  { rejectValue: string }
>(
  'properties/uploadPhoto',
  async ({ propertyId, fileUri, mimeType, fileName }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        type: mimeType,
        name: fileName,
      } as unknown as Blob);

      return await apiRequest<Property>(`/properties/${propertyId}/photos`, {
        method: 'POST',
        body: formData,
      });
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Erreur lors de l'envoi photo",
      );
    }
  },
);

export const addPropertyTagThunk = createAsyncThunk<
  Property,
  PropertyTagPayload,
  { rejectValue: string }
>('properties/addTag', async ({ propertyId, tag }, { rejectWithValue }) => {
  try {
    return await apiRequest<Property>(`/properties/${propertyId}/tags`, {
      method: 'POST',
      body: JSON.stringify({ tag }),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : "Erreur lors de l'ajout du tag",
    );
  }
});

export const removePropertyTagThunk = createAsyncThunk<
  Property,
  PropertyTagPayload,
  { rejectValue: string }
>('properties/removeTag', async ({ propertyId, tag }, { rejectWithValue }) => {
  try {
    return await apiRequest<Property>(
      `/properties/${propertyId}/tags/${encodeURIComponent(tag)}`,
      {
        method: 'DELETE',
      },
    );
  } catch (err) {
    return rejectWithValue(
      err instanceof Error
        ? err.message
        : 'Erreur lors de la suppression du tag',
    );
  }
});

function normalizeProperty(property: Property): Property {
  return {
    ...property,
    title: property.title ?? property.address ?? 'Bien sans titre',
    documents: Array.isArray(property.documents) ? property.documents : [],
    photos: Array.isArray(property.photos) ? property.photos : [],
    tags: Array.isArray(property.tags) ? property.tags : [],
  };
}

function upsertProperty(state: PropertiesState, rawProperty: Property): void {
  const property = normalizeProperty(rawProperty);
  state.items[property.id] = property;
  if (!state.ids.includes(property.id)) {
    state.ids.push(property.id);
  }
}

const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    selectProperty(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    resetPropertyRequestStatus(
      state,
      action: PayloadAction<PropertyRequestKey>,
    ) {
      state.requests[action.payload] = createInitialRequestState();
    },
  },
  extraReducers: builder => {
    registerThunkStatus(
      builder,
      fetchPropertiesThunk,
      'fetchAll',
      (state, action) => {
        for (const property of action.payload) {
          upsertProperty(state, property);
        }
      },
    );
    registerThunkStatus(
      builder,
      createPropertyThunk,
      'create',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
    registerThunkStatus(
      builder,
      fetchPropertyByIdThunk,
      'fetchById',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
    registerThunkStatus(
      builder,
      updatePropertyThunk,
      'update',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
    registerThunkStatus(
      builder,
      deletePropertyThunk,
      'remove',
      (state, action) => {
        const deletedId = action.payload;
        delete state.items[deletedId];
        state.ids = state.ids.filter(id => id !== deletedId);
        if (state.selectedId === deletedId) {
          state.selectedId = null;
        }
      },
    );
    registerThunkStatus(
      builder,
      uploadPropertyDocumentThunk,
      'uploadDocument',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
    registerThunkStatus(
      builder,
      uploadPropertyPhotoThunk,
      'uploadPhoto',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
    registerThunkStatus(
      builder,
      addPropertyTagThunk,
      'addTag',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
    registerThunkStatus(
      builder,
      removePropertyTagThunk,
      'removeTag',
      (state, action) => {
        upsertProperty(state, action.payload);
      },
    );
  },
});

export const { selectProperty, resetPropertyRequestStatus } =
  propertiesSlice.actions;
export const propertiesReducer = propertiesSlice.reducer;

type PropertiesRootState = { properties: PropertiesState };

export const selectPropertiesState = (
  state: PropertiesRootState,
): PropertiesState => state.properties;

export const selectPropertiesById = (
  state: PropertiesRootState,
): Record<string, Property> => state.properties.items;

export const selectPropertyIds = (state: PropertiesRootState): string[] =>
  state.properties.ids;

export const selectAllProperties = createSelector(
  [selectPropertyIds, selectPropertiesById],
  (ids, items): Property[] =>
    ids.map(id => items[id]).filter((item): item is Property => Boolean(item)),
);

export const selectPropertyById = (
  state: PropertiesRootState,
  propertyId: string,
): Property | undefined => state.properties.items[propertyId];

export const selectSelectedPropertyId = (
  state: PropertiesRootState,
): string | null => state.properties.selectedId;

export const selectSelectedProperty = createSelector(
  [selectSelectedPropertyId, selectPropertiesById],
  (selectedId, items): Property | null =>
    selectedId ? items[selectedId] ?? null : null,
);

export const selectPropertiesRequests = (
  state: PropertiesRootState,
): Record<PropertyRequestKey, AsyncRequestState> => state.properties.requests;

export const selectPropertyRequest = (
  state: PropertiesRootState,
  key: PropertyRequestKey,
): AsyncRequestState => state.properties.requests[key];

export const selectPropertyRequestStatus = (
  state: PropertiesRootState,
  key: PropertyRequestKey,
): AsyncStatus => state.properties.requests[key].status;

export const selectPropertyRequestError = (
  state: PropertiesRootState,
  key: PropertyRequestKey,
): string | null => state.properties.requests[key].error;

export const selectIsPropertyRequestPending = (
  state: PropertiesRootState,
  key: PropertyRequestKey,
): boolean => state.properties.requests[key].status === 'pending';

export const selectPropertyStageCounts = createSelector(
  [selectAllProperties],
  (properties): DoorFilterCounts => {
    const counts: DoorFilterCounts = {
      to_visit: 0,
      visited: 0,
      negotiating: 0,
      offered: 0,
    };
    for (const property of properties) {
      if (property.status === 'to_visit') counts.to_visit += 1;
      else if (property.status === 'visited') counts.visited += 1;
      else if (property.status === 'negotiating') counts.negotiating += 1;
      else if ((property.status as string) === 'offered') counts.offered += 1;
    }
    return counts;
  },
);

export const REQUIRED_DOCUMENTS_COUNT = 7;

export interface MissingDocumentsSummary {
  propertiesCount: number;
  missingDocumentsCount: number;
  firstPropertyId: string | null;
}

export const selectMissingDocumentsSummary = createSelector(
  [selectAllProperties],
  (properties): MissingDocumentsSummary => {
    let propertiesCount = 0;
    let missingDocumentsCount = 0;
    let firstPropertyId: string | null = null;

    for (const property of properties) {
      if (property.status === 'abandoned') {
        continue;
      }
      const missing = Math.max(
        0,
        REQUIRED_DOCUMENTS_COUNT - (property.documents?.length ?? 0),
      );
      if (missing > 0) {
        propertiesCount += 1;
        missingDocumentsCount += missing;
        if (!firstPropertyId) {
          firstPropertyId = property.id;
        }
      }
    }

    return { propertiesCount, missingDocumentsCount, firstPropertyId };
  },
);

export interface UpcomingVisitsSummary {
  count: number;
  nextPropertyId: string | null;
  nextPropertyTitle: string | null;
  nextVisitAt: string | null;
}

export const getUpcomingVisitsSummary = (
  properties: Property[],
  nowMs: number = Date.now(),
): UpcomingVisitsSummary => {
  const upcoming = properties
    .filter(property => {
      if (property.status === 'abandoned' || !property.nextVisitAt) {
        return false;
      }
      const timestamp = Date.parse(property.nextVisitAt);
      return Number.isFinite(timestamp) && timestamp >= nowMs;
    })
    .sort(
      (a, b) =>
        Date.parse(a.nextVisitAt as string) -
        Date.parse(b.nextVisitAt as string),
    );

  const next = upcoming[0];
  return {
    count: upcoming.length,
    nextPropertyId: next?.id ?? null,
    nextPropertyTitle: next?.title ?? null,
    nextVisitAt: next?.nextVisitAt ?? null,
  };
};

export const selectUpcomingVisitsSummary = createSelector(
  [selectAllProperties],
  (properties): UpcomingVisitsSummary => getUpcomingVisitsSummary(properties),
);
