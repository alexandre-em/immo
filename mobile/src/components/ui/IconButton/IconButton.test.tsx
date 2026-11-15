import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { lightColors } from '../../../theme/tokens';
import { IconButton } from './IconButton';
import { FAB } from '../FAB';

describe('IconButton & FAB', () => {
  it('renders IconButton with default bordered style and triggers onPress', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <IconButton
        testID="icon-btn"
        icon="edit"
        accessibilityLabel="Modifier"
        onPress={onPress}
      />,
    );

    const btn = getByTestId('icon-btn');
    expect(btn.props.accessibilityRole).toBe('button');
    expect(btn.props.accessibilityLabel).toBe('Modifier');

    fireEvent.press(btn);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders round and ghost variants and respects disabled state', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <IconButton
        testID="round-btn"
        icon="back"
        variant="round"
        disabled
        accessibilityLabel="Retour sur la photo"
        onPress={onPress}
      />,
    );

    const btn = getByTestId('round-btn');
    expect(btn.props.accessibilityState).toEqual({ disabled: true });

    fireEvent.press(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders FAB with safran background and door-arc radius', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<FAB testID="fab-add" onPress={onPress} />);

    const fab = getByTestId('fab-add');
    expect(fab.props.accessibilityLabel).toBe('Ajouter un bien');
    expect(fab.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          width: 58,
          height: 58,
          borderTopLeftRadius: 18,
          borderTopRightRadius: 32,
          borderBottomRightRadius: 18,
          borderBottomLeftRadius: 18,
        }),
        expect.objectContaining({
          backgroundColor: lightColors.safran,
        }),
      ]),
    );

    fireEvent.press(fab);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
