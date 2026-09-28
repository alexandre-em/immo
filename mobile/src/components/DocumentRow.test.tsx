import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { DocumentRow } from './DocumentRow';
import { DocumentItem } from '../types/property';

function makeDoc(overrides: Partial<DocumentItem> = {}): DocumentItem {
  return {
    id: 'd1',
    category: 'condo',
    label: "PV d'AG 2025",
    status: 'missing',
    ...overrides,
  };
}

describe('DocumentRow', () => {
  it('shows an Importer button and calls onImport when the document is not received', () => {
    const onImport = jest.fn();
    render(
      <DocumentRow
        document={makeDoc({ status: 'requested' })}
        onImport={onImport}
      />,
    );

    fireEvent.press(screen.getByText('Importer'));
    expect(onImport).toHaveBeenCalledTimes(1);
  });

  it('shows "reçu" instead of an import button once received', () => {
    render(
      <DocumentRow
        document={makeDoc({ status: 'received' })}
        onImport={jest.fn()}
      />,
    );

    expect(screen.getByText('reçu')).toBeTruthy();
    expect(screen.queryByText('Importer')).toBeNull();
  });
});
