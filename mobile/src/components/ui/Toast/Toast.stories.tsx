import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View, StyleSheet } from 'react-native';
import { Toast } from './Toast';
import { Button } from '../Button';

const meta: Meta<typeof Toast> = {
  title: 'UI/Toast',
  component: Toast,
  decorators: [
    Story => (
      <View style={storyStyles.container}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Toast>;

export const Success: Story = {
  args: {
    variant: 'success',
    message: 'Bien ajouté au carnet avec succès',
    actionLabel: 'Annuler',
    onAction: () => {},
    durationMs: 0,
  },
};

export const ErrorState: Story = {
  args: {
    variant: 'error',
    message: 'Impossible de synchroniser les photos',
    actionLabel: 'Réessayer',
    onAction: () => {},
    durationMs: 0,
  },
};

export const Info: Story = {
  args: {
    variant: 'info',
    message: '3 nouvelles transactions DVF trouvées dans la rue',
    durationMs: 0,
  },
};

function InteractiveToastDemo() {
  const [show, setShow] = useState(false);
  return (
    <View style={storyStyles.interactiveBox}>
      <Button
        title={show ? 'Masquer Toast' : 'Déclencher Toast'}
        variant="primary"
        size="md"
        onPress={() => setShow(prev => !prev)}
      />
      {show ? (
        <Toast
          variant="success"
          message="Modifications enregistrées"
          actionLabel="Fermer"
          onAction={() => setShow(false)}
          onDismiss={() => setShow(false)}
          durationMs={4000}
        />
      ) : null}
    </View>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveToastDemo />,
};

const storyStyles = StyleSheet.create({
  container: {
    padding: 20,
    width: 360,
    gap: 12,
  },
  interactiveBox: {
    gap: 16,
  },
});
