import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Radio } from './Radio';
import { lightColors } from '../../../theme/tokens';

describe('Radio (V2)', () => {
  it('renders unselected state with muted border and no inner dot', () => {
    const { getByTestId, queryByTestId } = render(
      <Radio selected={false} label="Investissement locatif" />,
    );

    const radio = getByTestId('radio');
    expect(radio.props.accessibilityRole).toBe('radio');
    expect(radio.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
    });

    const circle = getByTestId('radio-circle');
    expect(circle.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          borderColor: lightColors.muted,
          borderWidth: 1.5,
        }),
      ]),
    );
    expect(queryByTestId('radio-dot')).toBeNull();
  });

  it('renders selected state with 2px persienne border and 12px inner dot', () => {
    const { getByTestId } = render(
      <Radio selected={true} label="Résidence principale" />,
    );

    const radio = getByTestId('radio');
    expect(radio.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });

    const circle = getByTestId('radio-circle');
    expect(circle.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          borderColor: lightColors.persienne,
          borderWidth: 2,
        }),
      ]),
    );

    const dot = getByTestId('radio-dot');
    expect(dot.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          width: 12,
          height: 12,
        }),
        expect.objectContaining({
          backgroundColor: lightColors.persienne,
        }),
      ]),
    );
  });

  it('calls onPress when pressed and ignores press when disabled', () => {
    const onPress = jest.fn();
    const { getByTestId, rerender } = render(
      <Radio selected={false} onPress={onPress} label="Option A" />,
    );

    fireEvent.press(getByTestId('radio'));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(
      <Radio selected={false} disabled onPress={onPress} label="Option A" />,
    );
    fireEvent.press(getByTestId('radio'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('supports labelPosition="left" for sort sheet rows', () => {
    const { getByText } = render(
      <Radio
        selected={true}
        label="Note pondérée (décroissant)"
        labelPosition="left"
      />,
    );

    const labelEl = getByText('Note pondérée (décroissant)');
    expect(labelEl.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ fontWeight: '600' })]),
    );
  });
});
