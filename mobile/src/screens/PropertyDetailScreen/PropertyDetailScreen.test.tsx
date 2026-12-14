import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { apiRequest } from '../../services/apiClient';
import { pickDocument, pickPhoto } from '../../services/mediaPicker';
import { createAppStore } from '../../store';
import { PropertyDetailScreen } from './PropertyDetailScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

jest.mock('../../services/mediaPicker', () => ({
  pickPhoto: jest.fn(),
  pickDocument: jest.fn(),
}));

const mockedPickPhoto = pickPhoto as jest.MockedFunction<typeof pickPhoto>;
const mockedPickDocument = pickDocument as jest.MockedFunction<
  typeof pickDocument
>;

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('PropertyDetailScreen', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    mockedPickPhoto.mockReset();
    mockedPickDocument.mockReset();
  });

  it('renders summary, saves notes, manages tags, displays checklist and navigates to Negotiation', async () => {
    const baseProperty = {
      id: 'p1',
      title: '14 rue de la Paix',
      postalCode: '69001',
      city: 'Lyon',
      price: 320000,
      surface: 68,
      rooms: 3,
      status: 'visited' as const,
      dpe: 'C' as const,
      tags: ['Lumineux'],
      photos: ['photo1.jpg'],
      documents: [{ id: 'd1', category: 'energy', label: 'DPE' }],
      notes: 'Bonne exposition',
    };

    mockedApiRequest
      .mockResolvedValueOnce({ ...baseProperty, notes: 'Chaussée calme' })
      .mockResolvedValueOnce({
        ...baseProperty,
        notes: 'Chaussée calme',
        tags: ['Lumineux', 'Balcon sud'],
      });

    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: { p1: baseProperty },
      },
    });
    const navigate = jest.fn();
    const goBack = jest.fn();
    const navigation = { navigate, goBack } as unknown as NonNullable<
      React.ComponentProps<typeof PropertyDetailScreen>['navigation']
    >;
    const route = {
      key: 'PropertyDetail-1',
      name: 'PropertyDetail',
      params: { propertyId: 'p1' },
    } as const;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <PropertyDetailScreen navigation={navigation} route={route} />
      </Provider>,
    );

    expect(getByTestId('screen-property-detail')).toBeTruthy();
    expect(getByText('14 rue de la Paix')).toBeTruthy();
    expect(getByTestId('property-detail-documents-card')).toBeTruthy();
    expect(getByTestId('property-detail-doc-0')).toBeTruthy();

    fireEvent.changeText(
      getByTestId('property-detail-notes-input'),
      'Chaussée calme',
    );
    fireEvent.press(getByTestId('property-detail-save-notes-button'));

    await waitFor(() => {
      expect(getByTestId('property-detail-notes-saved')).toBeTruthy();
    });

    fireEvent.changeText(
      getByTestId('property-detail-tag-input'),
      'Balcon sud',
    );
    fireEvent.press(getByTestId('property-detail-add-tag-button'));

    await waitFor(() => {
      expect(getByText('Balcon sud ×')).toBeTruthy();
    });

    fireEvent.press(getByTestId('property-detail-negotiation-button'));
    expect(navigate).toHaveBeenCalledWith('Negotiation', { propertyId: 'p1' });
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof PropertyDetailScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <Provider store={store}>
        <PropertyDetailScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
  it('uploads photo and document when picked', async () => {
    const baseProperty = {
      id: 'p1',
      title: '14 rue de la Paix',
      status: 'visited' as const,
      tags: [],
      photos: [],
      documents: [],
    };
    mockedPickPhoto.mockResolvedValueOnce({
      uri: 'file:///photo.jpg',
      mimeType: 'image/jpeg',
      fileName: 'photo.jpg',
    });
    mockedPickDocument.mockResolvedValueOnce({
      uri: 'file:///tax.pdf',
      mimeType: 'application/pdf',
      fileName: 'tax.pdf',
    });
    mockedApiRequest
      .mockResolvedValueOnce({ ...baseProperty, photos: ['photo.jpg'] })
      .mockResolvedValueOnce({
        ...baseProperty,
        photos: ['photo.jpg'],
        documents: [{ id: 'd2', category: 'tax', label: 'Taxe foncière' }],
      });

    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: { p1: baseProperty },
      },
    });
    const route = {
      key: 'PropertyDetail-1',
      name: 'PropertyDetail',
      params: { propertyId: 'p1' },
    } as const;

    const { getByTestId, getAllByText } = render(
      <Provider store={store}>
        <PropertyDetailScreen route={route} />
      </Provider>,
    );

    fireEvent.press(getByTestId('property-detail-add-photo-button'));
    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith(
        '/properties/p1/photos',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    fireEvent.press(getAllByText('Importer')[0]);
    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith(
        '/properties/p1/documents',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });
  it('archives and deletes property and navigates back', async () => {
    const baseProperty = {
      id: 'p1',
      title: '14 rue de la Paix',
      status: 'visited' as const,
      tags: [],
      photos: [],
      documents: [],
    };
    mockedApiRequest
      .mockResolvedValueOnce({ ...baseProperty, status: 'abandoned' })
      .mockResolvedValueOnce(undefined);

    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: { p1: baseProperty },
      },
    });
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof PropertyDetailScreen>['navigation']
    >;
    const route = {
      key: 'PropertyDetail-1',
      name: 'PropertyDetail',
      params: { propertyId: 'p1' },
    } as const;

    const { getByTestId } = render(
      <Provider store={store}>
        <PropertyDetailScreen navigation={navigation} route={route} />
      </Provider>,
    );

    fireEvent.press(getByTestId('property-detail-archive-button'));
    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith(
        '/properties/p1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ status: 'abandoned' }),
        }),
      );
      expect(goBack).toHaveBeenCalledTimes(1);
    });

    fireEvent.press(getByTestId('property-detail-delete-button'));
    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith(
        '/properties/p1',
        expect.objectContaining({ method: 'DELETE' }),
      );
      expect(goBack).toHaveBeenCalledTimes(2);
    });
  });
});
