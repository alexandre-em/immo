import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { MainSortBar } from './MainSortBar';

describe('MainSortBar', () => {
  it('formats plural, singular, and zero counts', () => {
    const { getByTestId, rerender } = render(
      <MainSortBar count={3} sortOrder="rank" />,
    );
    expect(getByTestId('main-sort-bar-count').props.children).toBe(
      '3 biens suivis',
    );

    rerender(<MainSortBar count={1} sortOrder="rank" />);
    expect(getByTestId('main-sort-bar-count').props.children).toBe(
      '1 bien suivi',
    );

    rerender(<MainSortBar count={0} sortOrder="rank" />);
    expect(getByTestId('main-sort-bar-count').props.children).toBe(
      'Aucun bien suivi',
    );
  });

  it('displays sort label and triggers onSortPress', () => {
    const onSortPress = jest.fn();
    const { getByTestId } = render(
      <MainSortBar count={2} sortOrder="price_asc" onSortPress={onSortPress} />,
    );

    expect(getByTestId('main-sort-bar-sort-label').props.children).toBe(
      'Trié : prix croissant',
    );

    fireEvent.press(getByTestId('main-sort-bar-sort-button'));
    expect(onSortPress).toHaveBeenCalledTimes(1);
  });
});
