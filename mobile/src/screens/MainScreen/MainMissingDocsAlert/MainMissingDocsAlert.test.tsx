import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { MainMissingDocsAlert } from './MainMissingDocsAlert';

describe('MainMissingDocsAlert', () => {
  it('renders nothing when there are no missing documents', () => {
    const { queryByTestId } = render(
      <MainMissingDocsAlert propertiesCount={0} missingDocumentsCount={0} />,
    );

    expect(queryByTestId('main-missing-docs-alert')).toBeNull();
  });

  it('renders singular and plural messages', () => {
    const { getByText, rerender } = render(
      <MainMissingDocsAlert propertiesCount={1} missingDocumentsCount={1} />,
    );

    expect(getByText('1 document manquant')).toBeTruthy();
    expect(getByText('1 bien suivi à compléter avant offre')).toBeTruthy();

    rerender(
      <MainMissingDocsAlert propertiesCount={2} missingDocumentsCount={5} />,
    );

    expect(getByText('5 documents manquants')).toBeTruthy();
    expect(getByText('2 biens suivis à compléter avant offre')).toBeTruthy();
  });

  it('triggers onPress and onDismiss callbacks', () => {
    const onPress = jest.fn();
    const onDismiss = jest.fn();

    const { getByLabelText, getByText } = render(
      <MainMissingDocsAlert
        propertiesCount={1}
        missingDocumentsCount={3}
        onPress={onPress}
        onDismiss={onDismiss}
      />,
    );

    fireEvent.press(getByText('Compléter'));
    expect(onPress).toHaveBeenCalledTimes(1);

    fireEvent.press(getByLabelText('Fermer'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
