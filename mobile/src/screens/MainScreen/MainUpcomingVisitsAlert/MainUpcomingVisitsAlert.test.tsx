import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { MainUpcomingVisitsAlert } from './MainUpcomingVisitsAlert';

describe('MainUpcomingVisitsAlert', () => {
  it('renders nothing when count is 0', () => {
    const { queryByTestId } = render(<MainUpcomingVisitsAlert count={0} />);

    expect(queryByTestId('main-upcoming-visits-alert')).toBeNull();
  });

  it('renders singular and plural titles with next property info', () => {
    const { getByText, rerender } = render(
      <MainUpcomingVisitsAlert
        count={1}
        nextPropertyTitle="12 rue des Lilas"
      />,
    );

    expect(getByText('1 visite à venir')).toBeTruthy();
    expect(getByText('Prochaine : 12 rue des Lilas')).toBeTruthy();

    rerender(
      <MainUpcomingVisitsAlert
        count={3}
        nextPropertyTitle="5 impasse du Parc"
      />,
    );

    expect(getByText('3 visites à venir')).toBeTruthy();
    expect(getByText('Prochaine : 5 impasse du Parc')).toBeTruthy();
  });

  it('triggers onPress and onDismiss callbacks', () => {
    const onPress = jest.fn();
    const onDismiss = jest.fn();

    const { getByLabelText, getByText } = render(
      <MainUpcomingVisitsAlert
        count={2}
        nextPropertyTitle="Appartement Lyon 6"
        onPress={onPress}
        onDismiss={onDismiss}
      />,
    );

    fireEvent.press(getByText('Voir le bien'));
    expect(onPress).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('Fermer'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
