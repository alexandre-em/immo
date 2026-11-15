import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import { lightColors } from '../../../theme/tokens';
import { DocumentList, DocumentRow } from './DocumentRow';

describe('DocumentRow', () => {
  it('renders received, pending, and missing states and triggers onImport', () => {
    const onImportPending = jest.fn();
    const onImportMissing = jest.fn();

    const { getByTestId } = render(
      <DocumentList testID="doc-list">
        <DocumentRow
          testID="doc-received"
          title="PV d'AG 2025"
          status="received"
        />
        <DocumentRow
          testID="doc-pending"
          title="PV d'AG 2023"
          status="pending"
          onImport={onImportPending}
        />
        <DocumentRow
          testID="doc-missing"
          title="Diagnostic technique global (DTG)"
          status="missing"
          showDivider={false}
          onImport={onImportMissing}
        />
      </DocumentList>,
    );

    expect(getByTestId('doc-received-received').props.children).toBe('reçu');
    expect(
      StyleSheet.flatten(getByTestId('doc-received-indicator').props.style)
        .backgroundColor,
    ).toBe(lightColors.persienne);

    expect(getByTestId('doc-pending-subtitle').props.children).toBe(
      'En attente du vendeur',
    );
    expect(
      StyleSheet.flatten(getByTestId('doc-pending-indicator').props.style)
        .backgroundColor,
    ).toBe(lightColors.safran);

    expect(
      StyleSheet.flatten(getByTestId('doc-missing-title').props.style).color,
    ).toBe(lightColors.muted);

    fireEvent.press(getByTestId('doc-pending-import'));
    expect(onImportPending).toHaveBeenCalledTimes(1);

    fireEvent.press(getByTestId('doc-missing-import'));
    expect(onImportMissing).toHaveBeenCalledTimes(1);
  });
});
