import React from 'react';
import { render } from '@testing-library/react-native';
import { PlaceholderImage } from './PlaceholderImage';

describe('PlaceholderImage', () => {
  it('renders correctly with accessibility label', () => {
    const { getByLabelText } = render(
      <PlaceholderImage size="md" testID="placeholder-img" />,
    );
    expect(getByLabelText('Emplacement photo en attente')).toBeTruthy();
  });

  it('renders different sizes without crash', () => {
    const { getByTestId } = render(
      <>
        <PlaceholderImage size="sm" testID="img-sm" />
        <PlaceholderImage size="banner" testID="img-banner" />
      </>,
    );
    expect(getByTestId('img-sm')).toBeTruthy();
    expect(getByTestId('img-banner')).toBeTruthy();
  });
});
