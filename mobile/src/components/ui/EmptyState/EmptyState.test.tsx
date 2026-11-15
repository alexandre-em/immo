import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import {
  AnalysisLoader,
  EmptyState,
  PropertyCardSkeleton,
  SpinningDoorIcon,
} from './EmptyState';

describe('EmptyState & LoadingStates', () => {
  it('renders EmptyState illustration, title, description, and triggers onActionPress', () => {
    const onActionPress = jest.fn();
    const { getByTestId, getByText } = render(
      <EmptyState testID="empty" onActionPress={onActionPress} />,
    );

    expect(getByTestId('empty-illustration')).toBeTruthy();
    expect(getByTestId('empty-title').props.children).toBe(
      "Aucun bien pour l'instant",
    );
    fireEvent.press(getByText('Ajouter un bien'));
    expect(onActionPress).toHaveBeenCalledTimes(1);
  });

  it('renders AnalysisLoader with steps and spinning door', () => {
    const { getByTestId } = render(
      <AnalysisLoader testID="loader" title="Lecture du PV d'AG 2025" />,
    );

    expect(getByTestId('loader-title').props.children).toBe(
      "Lecture du PV d'AG 2025",
    );
    expect(getByTestId('loader-step-docs')).toBeTruthy();
    expect(getByTestId('loader-step-sector')).toBeTruthy();
    expect(getByTestId('loader-step-negotiation')).toBeTruthy();
  });

  it('renders SpinningDoorIcon with fixed frame and left-hinged door leaf', () => {
    const { getByTestId } = render(
      <SpinningDoorIcon testID="door" size={48} />,
    );

    expect(getByTestId('door')).toBeTruthy();
    expect(getByTestId('door-frame')).toBeTruthy();
    const leaf = getByTestId('door-leaf');
    expect(leaf.props.style).toEqual(
      expect.objectContaining({
        transform: expect.arrayContaining([
          expect.objectContaining({ translateX: expect.any(Number) }),
        ]),
      }),
    );
  });

  it('renders PropertyCardSkeleton thumbnail and 3 lines', () => {
    const { getByTestId } = render(<PropertyCardSkeleton testID="sk" />);

    expect(getByTestId('sk-thumb')).toBeTruthy();
    expect(getByTestId('sk-line-1')).toBeTruthy();
    expect(getByTestId('sk-line-2')).toBeTruthy();
    expect(getByTestId('sk-line-3')).toBeTruthy();
  });
});
