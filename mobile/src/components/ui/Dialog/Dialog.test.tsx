import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { doorArc, lightColors } from '../../../theme/tokens';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('renders title, description, door-arc radius, and triggers cancel/confirm callbacks', () => {
    const onCancel = jest.fn();
    const onConfirm = jest.fn();

    const { getByTestId, getByText } = render(
      <Dialog
        testID="delete-dialog"
        title="Supprimer ce bien ?"
        description="Cette action est définitive."
        cancelLabel="Annuler"
        confirmLabel="Supprimer"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    expect(getByTestId('delete-dialog-title').props.children).toBe(
      'Supprimer ce bien ?',
    );
    expect(getByTestId('delete-dialog-description').props.children).toBe(
      'Cette action est définitive.',
    );

    const box = getByTestId('delete-dialog-box');
    expect(box.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ...doorArc.dialog,
        }),
        expect.objectContaining({
          backgroundColor: lightColors.papier,
        }),
      ]),
    );

    fireEvent.press(getByText('Annuler'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.press(getByText('Supprimer'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('returns null when visible is false', () => {
    const { queryByTestId } = render(
      <Dialog
        testID="hidden-dialog"
        visible={false}
        title="Masqué"
        confirmLabel="OK"
      />,
    );

    expect(queryByTestId('hidden-dialog')).toBeNull();
  });
});
