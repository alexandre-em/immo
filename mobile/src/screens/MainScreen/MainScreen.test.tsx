import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import type { Property } from '../../types/property';
import { MainScreen } from './MainScreen';

const makeProperty = (
  id: string,
  status: Property['status'],
  docsCount = 7,
  nextVisitAt?: string,
): Property => ({
  id,
  title: `Bien ${id}`,
  status,
  tags: [],
  photos: [],
  nextVisitAt,
  documents: Array.from({ length: docsCount }, (_, index) => ({
    id: `${id}-doc-${index}`,
    category: 'diag',
    label: `Doc ${index}`,
  })),
});

describe('MainScreen', () => {
  it('renders MainHeader with credits from Redux store', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      credits: {
        ...baseState.credits,
        balance: 9,
      },
    });

    const { getByTestId } = render(
      <Provider store={store}>
        <MainScreen />
      </Provider>,
    );

    expect(getByTestId('screen-properties')).toBeTruthy();
    expect(getByTestId('main-header')).toBeTruthy();
    expect(getByTestId('main-header-credits')).toBeTruthy();
  });

  it('navigates to Purchase when credits button is pressed', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;

    const { getByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByTestId('main-header-credits'));
    expect(navigate).toHaveBeenCalledWith('Purchase');
  });

  it('filters properties when pressing DoorFilterBar, hides MainSortBar, shows top 3 and expands on Voir plus', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: makeProperty('p1', 'to_visit'),
          p2: makeProperty('p2', 'visited'),
          p3: makeProperty('p3', 'visited'),
          p4: makeProperty('p4', 'negotiating'),
          p5: makeProperty('p5', 'abandoned'),
        },
        ids: ['p1', 'p2', 'p3', 'p4', 'p5'],
      },
    });

    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByTestId, getByText, queryByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    expect(queryByTestId('main-sort-bar')).toBeNull();
    expect(getByTestId('main-door-filter')).toBeTruthy();
    expect(getByTestId('door-filter-count-to_visit').props.children).toBe(1);
    expect(getByTestId('door-filter-count-visited').props.children).toBe(2);
    expect(getByTestId('door-filter-count-negotiating').props.children).toBe(1);
    expect(getByTestId('door-filter-count-offered').props.children).toBe(0);

    const visitedCol = getByTestId('door-filter-col-visited');
    fireEvent.press(visitedCol);
    expect(visitedCol.props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true }),
    );
    expect(queryByTestId('main-property-list-card-p1')).toBeNull();
    expect(getByTestId('main-property-list-card-p2')).toBeTruthy();
    expect(getByTestId('main-property-list-card-p3')).toBeTruthy();

    // Toggling the same stage off restores the full top 3 list
    fireEvent.press(visitedCol);
    expect(getByTestId('main-property-list-card-p1')).toBeTruthy();
    expect(getByTestId('main-property-list-card-p2')).toBeTruthy();
    expect(getByTestId('main-property-list-card-p3')).toBeTruthy();
    expect(queryByTestId('main-property-list-card-p4')).toBeNull();

    fireEvent.press(getByText('Voir plus'));
    expect(navigate).toHaveBeenCalledWith('AllProperties');
  });

  it('renders missing docs alert under MainHeader for tracked properties and allows dismissing', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: makeProperty('p1', 'visited', 4),
          p2: makeProperty('p2', 'abandoned', 0),
        },
        ids: ['p1', 'p2'],
      },
    });

    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByLabelText, getByTestId, getByText, queryByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('main-missing-docs-alert')).toBeTruthy();
    expect(getByText('3 documents manquants')).toBeTruthy();

    fireEvent.press(getByText('Compléter'));
    expect(store.getState().properties.selectedId).toBe('p1');
    expect(navigate).toHaveBeenCalledWith('PropertyDetail', {
      propertyId: 'p1',
    });

    fireEvent.press(getByLabelText('Fermer'));
    expect(queryByTestId('main-missing-docs-alert')).toBeNull();
  });

  it('renders upcoming visits alert under MainHeader, navigates, and dismisses', () => {
    const baseState = createAppStore().getState();
    const futureVisit = new Date(Date.now() + 86_400_000).toISOString();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: makeProperty('p1', 'to_visit', 7, futureVisit),
          p2: makeProperty('p2', 'abandoned', 7, futureVisit),
        },
        ids: ['p1', 'p2'],
      },
    });

    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByLabelText, getByTestId, getByText, queryByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('main-upcoming-visits-alert')).toBeTruthy();
    expect(getByText('1 visite à venir')).toBeTruthy();

    fireEvent.press(getByText('Voir le bien'));
    expect(store.getState().properties.selectedId).toBe('p1');
    expect(navigate).toHaveBeenCalledWith('PropertyDetail', {
      propertyId: 'p1',
    });

    fireEvent.press(getByLabelText('Fermer'));
    expect(queryByTestId('main-upcoming-visits-alert')).toBeNull();
  });

  it('renders PropertyCard list from Redux and navigates on card press', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: { ...makeProperty('p1', 'visited'), price: 320000 },
          p2: { ...makeProperty('p2', 'to_visit'), price: 250000 },
        },
        ids: ['p1', 'p2'],
      },
    });

    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('main-property-list')).toBeTruthy();
    fireEvent.press(getByTestId('main-property-list-card-p1'));
    expect(store.getState().properties.selectedId).toBe('p1');
    expect(navigate).toHaveBeenCalledWith('PropertyDetail', {
      propertyId: 'p1',
    });
  });

  it('renders EmptyState when no properties and navigates to AddProperty', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('main-property-list-empty')).toBeTruthy();
    fireEvent.press(getByText('Ajouter un bien'));
    expect(navigate).toHaveBeenCalledWith('AddProperty');
  });

  it('renders Add property button without FAB and navigates to AddProperty when pressed', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByTestId, queryByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    expect(queryByTestId('main-add-fab')).toBeNull();
    fireEvent.press(getByTestId('main-add-property-button'));
    expect(navigate).toHaveBeenCalledWith('AddProperty');
  });

  it('renders upcoming visits action button when scheduled visits exist and navigates to visit tab', () => {
    const baseState = createAppStore().getState();
    const futureVisit = new Date(Date.now() + 86_400_000).toISOString();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: makeProperty('p1', 'to_visit', 7, futureVisit),
        },
        ids: ['p1'],
      },
    });
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByTestId('main-upcoming-visits-button'));
    expect(store.getState().properties.selectedId).toBe('p1');
    expect(navigate).toHaveBeenCalledWith('visit');
  });

  it('renders MainAdBanner and navigates to Purchase when pressed', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof MainScreen>['navigation']
    >;
    const { getByTestId } = render(
      <Provider store={store}>
        <MainScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByTestId('main-ad-banner'));
    expect(navigate).toHaveBeenCalledWith('Purchase');
  });
  it('hides MainAdBanner when isAdFree is true', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      credits: { ...baseState.credits, isAdFree: true },
    });
    const { queryByTestId } = render(
      <Provider store={store}>
        <MainScreen />
      </Provider>,
    );

    expect(queryByTestId('main-ad-banner')).toBeNull();
  });

  it('renders MainAdBanner above DoorFilterBar inside the scrollable list header', () => {
    const store = createAppStore();
    const { getByTestId } = render(
      <Provider store={store}>
        <MainScreen />
      </Provider>,
    );

    const list = getByTestId('main-property-list');
    expect(list.props.ListHeaderComponent).toBeTruthy();

    const adBanner = getByTestId('main-ad-banner');
    expect(adBanner.props.style).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ position: 'absolute' }),
      ]),
    );
    expect(getByTestId('main-door-filter')).toBeTruthy();
  });
});
