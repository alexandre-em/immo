import React from 'react';
import { PanResponder, Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';

import { lightColors, radius } from '../../../theme/tokens';
import { BottomSheet } from './BottomSheet';

describe('BottomSheet', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders title, handle, top sheet radius, children, and triggers callbacks', () => {
    const onActionPress = jest.fn();
    const onClose = jest.fn();

    const { getByTestId, getByText } = render(
      <BottomSheet
        testID="sort-sheet"
        title="Trier les portes"
        actionLabel="Effacer"
        onActionPress={onActionPress}
        onClose={onClose}
      >
        <Text>Meilleur score</Text>
      </BottomSheet>,
    );

    expect(getByTestId('sort-sheet-title').props.children).toBe(
      'Trier les portes',
    );
    expect(getByText('Meilleur score')).toBeTruthy();

    const sheet = getByTestId('sort-sheet-sheet');
    expect(sheet.props.style).toEqual(
      expect.objectContaining({
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
        backgroundColor: lightColors.papier,
      }),
    );

    fireEvent.press(getByTestId('sort-sheet-action'));
    expect(onActionPress).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('sort-sheet-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('expands when dragged upward, collapses when dragged down, and closes when dragged further down', () => {
    const createSpy = jest.spyOn(PanResponder, 'create');
    const onExpandChange = jest.fn();
    const onClose = jest.fn();

    const { getByTestId } = render(
      <BottomSheet
        testID="gesture-sheet"
        title="Trier les portes"
        onExpandChange={onExpandChange}
        onClose={onClose}
      >
        <Text>Contenu</Text>
      </BottomSheet>,
    );

    const getLatestHandleConfig = () =>
      createSpy.mock.calls[createSpy.mock.calls.length - 1][0];

    expect(getByTestId('gesture-sheet-sheet').props.accessibilityState).toEqual(
      { expanded: false },
    );

    // 1. Glissement vers le haut (dy = -90) -> agrandit le tiroir
    act(() => {
      const config = getLatestHandleConfig();
      config.onPanResponderMove?.(
        {} as never,
        { dy: -90, dx: 0, vy: -0.6 } as never,
      );
      config.onPanResponderRelease?.(
        {} as never,
        { dy: -90, dx: 0, vy: -0.6 } as never,
      );
    });

    expect(onExpandChange).toHaveBeenLastCalledWith(true);
    expect(getByTestId('gesture-sheet-sheet').props.accessibilityState).toEqual(
      { expanded: true },
    );

    // 2. Glissement modéré vers le bas (dy = 60) depuis l'état agrandi -> réduit le tiroir sans fermer
    act(() => {
      const config = getLatestHandleConfig();
      config.onPanResponderMove?.(
        {} as never,
        { dy: 60, dx: 0, vy: 0.4 } as never,
      );
      config.onPanResponderRelease?.(
        {} as never,
        { dy: 60, dx: 0, vy: 0.4 } as never,
      );
    });

    expect(onExpandChange).toHaveBeenLastCalledWith(false);
    expect(onClose).not.toHaveBeenCalled();
    expect(getByTestId('gesture-sheet-sheet').props.accessibilityState).toEqual(
      { expanded: false },
    );

    // 3. Glissement franc vers le bas (dy = 120) depuis l'état normal -> ferme le tiroir
    act(() => {
      const config = getLatestHandleConfig();
      config.onPanResponderMove?.(
        {} as never,
        { dy: 120, dx: 0, vy: 0.8 } as never,
      );
      config.onPanResponderRelease?.(
        {} as never,
        { dy: 120, dx: 0, vy: 0.8 } as never,
      );
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('returns null when visible is false', () => {
    const { queryByTestId } = render(
      <BottomSheet
        testID="hidden-sheet"
        visible={false}
        title="Trier les portes"
      />,
    );

    expect(queryByTestId('hidden-sheet')).toBeNull();
  });
});
