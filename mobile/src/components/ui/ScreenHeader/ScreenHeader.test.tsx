import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import { ScreenHeader } from './ScreenHeader';

describe('ScreenHeader', () => {
  it('renders title, subtitle, rightAction, and triggers onBack when back button is pressed', () => {
    const onBack = jest.fn();
    const { getByTestId, getByText } = render(
      <ScreenHeader
        testID="header"
        title="Analyse IA"
        subtitle="12 rue des Lilas, Lyon 6e"
        onBack={onBack}
        rightAction={<Text>12 crédits</Text>}
      />,
    );

    expect(getByTestId('header-title').props.children).toBe('Analyse IA');
    expect(getByTestId('header-subtitle').props.children).toBe(
      '12 rue des Lilas, Lyon 6e',
    );
    expect(getByText('12 crédits')).toBeTruthy();

    const backBtn = getByTestId('header-back');
    expect(backBtn.props.accessibilityLabel).toBe('Retour');

    fireEvent.press(backBtn);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('hides back button when onBack is omitted', () => {
    const { queryByTestId } = render(
      <ScreenHeader testID="no-back" title="Mon profil" />,
    );

    expect(queryByTestId('no-back-back')).toBeNull();
  });
});
