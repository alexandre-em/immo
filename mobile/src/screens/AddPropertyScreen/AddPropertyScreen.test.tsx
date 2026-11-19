import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { AddPropertyScreen } from './AddPropertyScreen';

describe('AddPropertyScreen', () => {
  it('renders header, property type selector and adapts checklist hint', () => {
    const { getByTestId, getByText } = render(<AddPropertyScreen />);

    expect(getByTestId('screen-add-property')).toBeTruthy();
    expect(getByTestId('add-property-header')).toBeTruthy();
    expect(getByText('Ajouter un bien')).toBeTruthy();
    expect(getByTestId('add-property-type-card')).toBeTruthy();
    expect(getByText('Checklist Appartement préparée')).toBeTruthy();

    fireEvent.press(getByText('Maison'));
    expect(getByText('Checklist Maison préparée')).toBeTruthy();
  });

  it('calls goBack when back button is pressed', () => {
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof AddPropertyScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <AddPropertyScreen navigation={navigation} />,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
