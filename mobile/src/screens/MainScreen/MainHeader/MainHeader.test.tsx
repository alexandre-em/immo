import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { MainHeader } from './MainHeader';

describe('MainHeader', () => {
  it('renders logo, greeting, title, and credits balance', () => {
    const { getByLabelText, getByTestId, getByText } = render(
      <MainHeader userName="Alexandre" credits={12} />,
    );

    expect(getByLabelText('Carnet Immo')).toBeTruthy();
    expect(getByTestId('main-header-greeting')).toBeTruthy();
    expect(getByText(/Bonjour/)).toBeTruthy();
    expect(getByText('Alexandre')).toBeTruthy();
    expect(getByTestId('main-header-title').props.children).toBe('Mes biens');
    expect(getByTestId('main-header-credits')).toBeTruthy();
  });

  it('calls onCreditsPress when credits button is pressed', () => {
    const onCreditsPress = jest.fn();
    const { getByTestId } = render(
      <MainHeader credits={8} onCreditsPress={onCreditsPress} />,
    );

    fireEvent.press(getByTestId('main-header-credits'));
    expect(onCreditsPress).toHaveBeenCalledTimes(1);
  });
});
