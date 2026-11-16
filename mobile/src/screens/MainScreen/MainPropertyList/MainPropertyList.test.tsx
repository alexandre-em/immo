import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import type { Property } from '../../../types/property';
import { MainPropertyList } from './MainPropertyList';

const sampleProperties: Property[] = [
  {
    id: 'p1',
    title: '12 rue des Lilas',
    city: 'Lyon 6e',
    price: 285000,
    rooms: 3,
    surface: 62,
    status: 'visited',
    tags: [],
    photos: [],
    documents: [
      { id: 'd1', category: 'diag', label: 'DPE' },
      { id: 'd2', category: 'diag', label: 'Amiante' },
    ],
  },
  {
    id: 'p2',
    title: '5 impasse du Parc',
    city: 'Villeurbanne',
    price: 410000,
    rooms: 4,
    surface: 98,
    status: 'negotiating',
    tags: [],
    photos: [],
    documents: [],
  },
];

describe('MainPropertyList', () => {
  it('renders property cards and triggers onSelectProperty', () => {
    const onSelectProperty = jest.fn();
    const { getByTestId, getByText } = render(
      <MainPropertyList
        properties={sampleProperties}
        sortOrder="rank"
        onSelectProperty={onSelectProperty}
      />,
    );

    expect(getByText('12 rue des Lilas, Lyon 6e')).toBeTruthy();
    expect(getByText('3 pièces · 62 m²')).toBeTruthy();
    expect(getByText('285 000 €')).toBeTruthy();
    expect(getByText('5 impasse du Parc, Villeurbanne')).toBeTruthy();

    fireEvent.press(getByTestId('main-property-list-card-p1'));
    expect(onSelectProperty).toHaveBeenCalledWith('p1');
  });

  it('renders global empty state and triggers onAddProperty', () => {
    const onAddProperty = jest.fn();
    const { getByTestId, getByText } = render(
      <MainPropertyList
        properties={[]}
        sortOrder="rank"
        onAddProperty={onAddProperty}
      />,
    );

    expect(getByTestId('main-property-list-empty')).toBeTruthy();
    fireEvent.press(getByText('Ajouter un bien'));
    expect(onAddProperty).toHaveBeenCalledTimes(1);
  });

  it('renders Voir plus button when hasMore is true and triggers onSeeMorePress', () => {
    const onSeeMorePress = jest.fn();
    const { getByTestId, getByText } = render(
      <MainPropertyList
        properties={sampleProperties}
        sortOrder="rank"
        hasMore
        onSeeMorePress={onSeeMorePress}
      />,
    );

    expect(getByTestId('main-property-list-see-more')).toBeTruthy();
    fireEvent.press(getByText('Voir plus'));
    expect(onSeeMorePress).toHaveBeenCalledTimes(1);
  });
});
