import React from 'react';
import { Animated } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import {
  ACTIVE_DOT_WIDTH,
  DOT_STEP_DURATION_MS,
  INACTIVE_DOT_WIDTH,
  PaginationDots,
} from './PaginationDots';

describe('PaginationDots', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders label "Photo 1 sur 5", marks active dot, and animates traversal from previous dot to selected dot', () => {
    const timingSpy = jest.spyOn(Animated, 'timing');
    const onSelectIndex = jest.fn();

    const { getByTestId, rerender } = render(
      <PaginationDots
        testID="photos-pager"
        total={5}
        currentIndex={0}
        onSelectIndex={onSelectIndex}
      />,
    );

    expect(getByTestId('photos-pager-label').props.children).toBe(
      'Photo 1 sur 5',
    );

    const firstDot = getByTestId('photos-pager-dot-0');
    const fourthDot = getByTestId('photos-pager-dot-3');

    expect(firstDot.props.accessibilityState).toEqual({ selected: true });
    expect(fourthDot.props.accessibilityState).toEqual({ selected: false });

    const firstPill = getByTestId('photos-pager-dot-0-pill');
    const fourthPill = getByTestId('photos-pager-dot-3-pill');

    expect(firstPill.props.style).toEqual(
      expect.objectContaining({
        width: ACTIVE_DOT_WIDTH,
      }),
    );
    expect(fourthPill.props.style).toEqual(
      expect.objectContaining({
        width: INACTIVE_DOT_WIDTH,
      }),
    );

    fireEvent.press(fourthDot);
    expect(onSelectIndex).toHaveBeenCalledWith(3);

    // Changement d'index de 0 -> 3 (distance = 3 points parcourus)
    rerender(
      <PaginationDots
        testID="photos-pager"
        total={5}
        currentIndex={3}
        onSelectIndex={onSelectIndex}
      />,
    );

    expect(timingSpy).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        toValue: 3,
        duration: 3 * DOT_STEP_DURATION_MS,
        useNativeDriver: false,
      }),
    );
    expect(getByTestId('photos-pager-label').props.children).toBe(
      'Photo 4 sur 5',
    );
    expect(getByTestId('photos-pager-dot-3').props.accessibilityState).toEqual({
      selected: true,
    });
  });

  it('returns null when total is 0', () => {
    const { queryByTestId } = render(
      <PaginationDots testID="empty-pager" total={0} currentIndex={0} />,
    );

    expect(queryByTestId('empty-pager')).toBeNull();
  });
});
