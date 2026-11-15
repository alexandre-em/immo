import React from 'react';
import { render } from '@testing-library/react-native';

import { CarnetImmoLogo } from './CarnetImmoLogo';

describe('CarnetImmoLogo', () => {
  it('renders with default size and accessibility label', () => {
    const { getByLabelText } = render(<CarnetImmoLogo />);
    const logo = getByLabelText('Carnet Immo');
    expect(logo.props.width).toBe(38);
    expect(logo.props.height).toBe(38);
  });

  it('supports custom size and testID', () => {
    const { getByTestId } = render(
      <CarnetImmoLogo size={64} testID="custom-logo" />,
    );
    const logo = getByTestId('custom-logo');
    expect(logo.props.width).toBe(64);
    expect(logo.props.height).toBe(64);
  });
});
