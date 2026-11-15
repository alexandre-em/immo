import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Checkbox } from './Checkbox';
import { lightColors } from '../../../theme/tokens';

describe('Checkbox (V2)', () => {
  it('renders unchecked state with transparent background and muted border', () => {
    const { getByTestId, queryByTestId } = render(
      <Checkbox checked={false} label="Règlement de copropriété" />,
    );

    const checkbox = getByTestId('checkbox');
    expect(checkbox.props.accessibilityRole).toBe('checkbox');
    expect(checkbox.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });

    const box = getByTestId('checkbox-box');
    expect(box.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          backgroundColor: 'transparent',
          borderColor: lightColors.muted,
        }),
      ]),
    );
    expect(queryByTestId('checkbox-check-icon')).toBeNull();
    expect(queryByTestId('checkbox-pending-icon')).toBeNull();
  });

  it('renders checked state with persienne fill and check icon', () => {
    const { getByTestId } = render(
      <Checkbox checked={true} label="Diagnostic DPE fourni" />,
    );

    const box = getByTestId('checkbox-box');
    expect(box.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          backgroundColor: lightColors.persienne,
          borderColor: lightColors.persienne,
        }),
      ]),
    );
    expect(getByTestId('checkbox-check-icon')).toBeTruthy();
  });

  it('renders pending state with safran fill and clock icon', () => {
    const { getByTestId, getByText } = render(
      <Checkbox
        status="pending"
        label="PV des 3 dernières AG"
        sublabel="Demandé à l’agence"
      />,
    );

    const checkbox = getByTestId('checkbox');
    expect(checkbox.props.accessibilityState).toEqual({
      checked: 'mixed',
      disabled: false,
    });

    const box = getByTestId('checkbox-box');
    expect(box.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          backgroundColor: lightColors.safran,
          borderColor: lightColors.safran,
        }),
      ]),
    );
    expect(getByTestId('checkbox-pending-icon')).toBeTruthy();
    expect(getByText('Demandé à l’agence')).toBeTruthy();
  });

  it('calls onPress with toggled boolean value and respects disabled prop', () => {
    const onPress = jest.fn();
    const { getByTestId, rerender } = render(
      <Checkbox checked={false} onPress={onPress} label="Option" />,
    );

    fireEvent.press(getByTestId('checkbox'));
    expect(onPress).toHaveBeenCalledWith(true);

    rerender(
      <Checkbox checked={true} disabled onPress={onPress} label="Option" />,
    );
    fireEvent.press(getByTestId('checkbox'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
