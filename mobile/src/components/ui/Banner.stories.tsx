import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View, StyleSheet } from 'react-native';
import { Banner } from './Banner';

const meta: Meta<typeof Banner> = {
  title: 'UI/Banner',
  component: Banner,
  decorators: [
    Story => (
      <View style={storyStyles.container}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Banner>;

export const Warning: Story = {
  args: {
    variant: 'warn',
    title: 'Diagnostic électrique à renouveler',
    body: 'Le DPE transmis date de plus de 10 ans et doit être actualisé avant signature.',
    actionLabel: 'Demander un nouveau diagnostic',
    onAction: () => {},
  },
};

export const Info: Story = {
  args: {
    variant: 'info',
    title: 'Visite prévue demain à 14h30',
    body: 'Pensez à prendre des photos de la cave et du tableau électrique.',
    actionLabel: 'Voir la checklist',
    onAction: () => {},
  },
};

export const Success: Story = {
  args: {
    variant: 'success',
    title: 'Analyse IA terminée',
    body: 'La négociation suggérée et l’estimation des travaux sont disponibles.',
    actionLabel: 'Consulter le rapport',
    onAction: () => {},
  },
};

export const ErrorState: Story = {
  args: {
    variant: 'error',
    title: 'Document illisible',
    body: 'Le procès-verbal d’AG est flou. Reprenez une photo nette.',
    actionLabel: 'Reprendre la photo',
    onAction: () => {},
    onClose: () => {},
  },
};

const storyStyles = StyleSheet.create({
  container: {
    padding: 20,
    width: 360,
    gap: 12,
  },
});
