import React from 'react';
import { render } from '@testing-library/react-native';

import { PhotoGalleryStrip } from './PhotoGalleryStrip';

describe('PhotoGalleryStrip', () => {
  it('renders nothing when photos is empty', () => {
    const { queryByTestId } = render(<PhotoGalleryStrip photos={[]} />);
    expect(queryByTestId('photo-gallery-strip')).toBeNull();
  });

  it('renders a thumbnail for each photo uri', () => {
    const { getByTestId } = render(
      <PhotoGalleryStrip
        photos={['https://example.com/1.jpg', 'file:///2.jpg']}
      />,
    );
    expect(getByTestId('photo-gallery-strip')).toBeTruthy();
    expect(getByTestId('photo-gallery-item-0')).toBeTruthy();
    expect(getByTestId('photo-gallery-item-1')).toBeTruthy();
  });
});
