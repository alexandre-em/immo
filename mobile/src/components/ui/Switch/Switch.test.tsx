import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Switch } from './Switch';
import { lightColors } from '../../../theme/tokens';

describe('Switch (V2)', () => {
  it('renders unchecked (off) state with trait track and papier thumb', () => {
    const { getByTestId } = render(
      <Switch value={false} accessibilityLabel="Mode hors-ligne" />,
    );

    const switchEl = getByTestId('switch');
    expect(switchEl.props.accessibilityRole).toBe('switch');
    expect(switchEl.props.accessibilityState).toEqual({
      checked: false,
      disabled: false,
    });

    const track = getByTestId('switch-track');
    expect(track.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ backgroundColor: lightColors.trait }),
      ]),
    );

    const thumb = getByTestId('switch-thumb');
    expect(thumb.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ left: 3 }),
        expect.objectContaining({ backgroundColor: lightColors.papier }),
      ]),
    );
  });

  it('renders checked (on) state with persienne track and onPersienne thumb at left 23', () => {
    const { getByTestId } = render(
      <Switch value={true} accessibilityLabel="Alertes baisse de prix" />,
    );

    const switchEl = getByTestId('switch');
    expect(switchEl.props.accessibilityState).toEqual({
      checked: true,
      disabled: false,
    });

    const track = getByTestId('switch-track');
    expect(track.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ backgroundColor: lightColors.persienne }),
      ]),
    );

    const thumb = getByTestId('switch-thumb');
    expect(thumb.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ left: 23 }),
        expect.objectContaining({ backgroundColor: lightColors.onPersienne }),
      ]),
    );
  });

  it('renders label and description when provided and toggles value on press', () => {
    const onValueChange = jest.fn();
    const { getByText, getByTestId } = render(
      <Switch
        value={false}
        onValueChange={onValueChange}
        label="Alertes baisse de prix"
        description="Notification immédiate"
      />,
    );

    expect(getByText('Alertes baisse de prix')).toBeTruthy();
    expect(getByText('Notification immédiate')).toBeTruthy();

    fireEvent.press(getByTestId('switch'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('does not call onValueChange when disabled', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <Switch
        value={true}
        disabled
        onValueChange={onValueChange}
        label="Option verrouillée"
      />,
    );

    const switchEl = getByTestId('switch');
    expect(switchEl.props.accessibilityState).toEqual({
      checked: true,
      disabled: true,
    });

    fireEvent.press(switchEl);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
