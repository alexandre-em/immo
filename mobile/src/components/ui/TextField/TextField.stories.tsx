import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { TextField } from './TextField';
import { Icon } from '../Icon';

const meta: Meta<typeof TextField> = {
  title: 'UI/TextField',
  component: TextField,
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    help: { control: 'text' },
    error: { control: 'text' },
    unit: { control: 'text' },
    disabled: { control: 'boolean' },
    optional: { control: 'boolean' },
    multiline: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof TextField>;

export const Default: Story = {
  args: {
    label: 'Adresse',
    placeholder: '12 rue des Lilas, Lyon 6e',
  },
};

export const WithUnit: Story = {
  args: {
    label: 'Prix affiché',
    placeholder: '285 000',
    unit: '€',
  },
};

export const WithSearchIcon: Story = {
  render: () => (
    <TextField
      label="Rechercher un bien"
      placeholder="Adresse, ville, note…"
      leftIcon={<Icon name="search" size={20} color="#51605D" />}
    />
  ),
};

export const WithHelpAndOptional: Story = {
  args: {
    label: 'Contact vendeur ou agence',
    optional: true,
    placeholder: 'Nom, téléphone ou agence',
    help: 'Modifiable après la visite.',
  },
};

export const WithError: Story = {
  args: {
    label: 'Surface',
    value: 'six cents',
    unit: 'm²',
    error: 'Entrez un nombre, par exemple 62.',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Prix affiché',
    value: '285 000',
    unit: '€',
    disabled: true,
    help: 'Modifiable après la visite.',
  },
};

export const MultilineNote: Story = {
  args: {
    label: 'Note de visite',
    multiline: true,
    placeholder: 'Cuisine refaite en 2022, bel espace lumineux côté cour.',
  },
};

function FormRowDemo() {
  const [price, setPrice] = useState('285 000');
  const [surface, setSurface] = useState('62');

  return (
    <View style={styles.formRow}>
      <TextField
        label="Prix affiché"
        value={price}
        onChangeText={setPrice}
        unit="€"
        containerStyle={styles.flexItem}
      />
      <TextField
        label="Surface"
        value={surface}
        onChangeText={setSurface}
        unit="m²"
        containerStyle={styles.flexItem}
      />
    </View>
  );
}

export const FormRowExample: Story = {
  render: () => <FormRowDemo />,
};

const styles = {
  formRow: {
    flexDirection: 'row' as const,
    gap: 16,
    width: '100%' as const,
    maxWidth: 360,
  },
  flexItem: {
    flex: 1,
  },
};
