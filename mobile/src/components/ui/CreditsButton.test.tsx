import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CreditsButton } from './CreditsButton';

describe('CreditsButton', () => {
  it('renders credit count in plural', () => {
    const { getByText, getByLabelText } = render(
      <CreditsButton credits={12} testID="credits-btn" />,
    );
    expect(getByText('12 crédits')).toBeTruthy();
    expect(getByLabelText('12 crédits disponibles')).toBeTruthy();
  });

  it('renders single credit in singular', () => {
    const { getByText } = render(<CreditsButton credits={1} />);
    expect(getByText('1 crédit')).toBeTruthy();
  });

  it('handles onPress callback when tapped', () => {
    const onPressMock = jest.fn();
    const { getByTestId } = render(
      <CreditsButton credits={5} onPress={onPressMock} testID="tap-btn" />,
    );
    fireEvent.press(getByTestId('tap-btn'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });
});
