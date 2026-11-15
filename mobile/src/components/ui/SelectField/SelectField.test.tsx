import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { SelectField } from './SelectField';

const OPTIONS = [
  { label: 'Appartement', value: 'appartement' },
  { label: 'Maison', value: 'maison' },
  { label: 'Immeuble', value: 'immeuble' },
] as const;

describe('SelectField', () => {
  it('opens menu on trigger press, selects an option, and closes menu', () => {
    const onValueChange = jest.fn();
    const { getByTestId, queryByTestId } = render(
      <SelectField
        testID="property-type"
        label="Type de bien"
        options={OPTIONS}
        value="appartement"
        onValueChange={onValueChange}
      />,
    );

    expect(queryByTestId('property-type-menu')).toBeNull();

    fireEvent.press(getByTestId('property-type-trigger'));
    expect(queryByTestId('property-type-menu')).not.toBeNull();

    fireEvent.press(getByTestId('property-type-option-maison'));
    expect(onValueChange).toHaveBeenCalledWith('maison');
    expect(queryByTestId('property-type-menu')).toBeNull();
  });

  it('does not open when disabled', () => {
    const { getByTestId, queryByTestId } = render(
      <SelectField
        testID="disabled-select"
        label="Type de bien"
        options={OPTIONS}
        value="appartement"
        disabled
      />,
    );

    const trigger = getByTestId('disabled-select-trigger');
    expect(trigger.props.accessibilityState).toEqual({
      disabled: true,
      expanded: false,
    });
    fireEvent.press(trigger);
    expect(queryByTestId('disabled-select-menu')).toBeNull();
  });
});
