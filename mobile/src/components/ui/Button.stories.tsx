import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'accent', 'destructive', 'text'],
      description: 'Variante visuelle du bouton',
    },
    size: {
      control: 'select',
      options: ['lg', 'md', 'sm'],
      description: 'Grand (52px), Moyen (46px), Petit (40px)',
    },
    disabled: {
      control: 'boolean',
    },
    loading: {
      control: 'boolean',
    },
    block: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    title: 'Créer la fiche et planifier la visite',
    variant: 'primary',
    size: 'lg',
    block: true,
  },
};

export const Secondary: Story = {
  args: {
    title: 'Annuler',
    variant: 'secondary',
    size: 'lg',
  },
};

export const Accent: Story = {
  args: {
    title: '+ Ajouter un bien',
    variant: 'accent',
    size: 'lg',
    block: true,
  },
};

export const Destructive: Story = {
  args: {
    title: 'Supprimer le bien',
    variant: 'destructive',
    size: 'lg',
    block: true,
  },
};

export const TextLink: Story = {
  args: {
    title: 'Acheter des crédits',
    variant: 'text',
    size: 'md',
  },
};

export const Sizes: Story = {
  render: () => (
    <View
      style={{ flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}
    >
      <Button variant="primary" size="lg" title="Grand (52px)" />
      <Button variant="primary" size="md" title="Moyen (46px)" />
      <Button variant="primary" size="sm" title="Petit (40px)" />
    </View>
  ),
};

export const States: Story = {
  render: () => (
    <View
      style={{ flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}
    >
      <Button variant="primary" size="md" title="Normal" />
      <Button variant="primary" size="md" title="Désactivé" disabled />
      <Button variant="primary" size="md" title="Analyse en cours" loading />
    </View>
  ),
};
