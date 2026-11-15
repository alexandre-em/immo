import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StyleSheet, View } from 'react-native';
import { Switch } from './Switch';

const meta: Meta<typeof Switch> = {
  title: 'UI/Switch',
  component: Switch,
  argTypes: {
    value: {
      control: 'boolean',
      description: 'État actif (on) ou inactif (off)',
    },
    label: {
      control: 'text',
      description: 'Libellé de la ligne d’option',
    },
    description: {
      control: 'text',
      description: 'Sous-texte explicatif optionnel',
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Switch>;

export const Off: Story = {
  args: {
    value: false,
    label: 'Mode hors-ligne (visites en sous-sol)',
  },
};

export const On: Story = {
  args: {
    value: true,
    label: 'Alertes baisse de prix',
  },
};

export const Standalone: Story = {
  args: {
    value: true,
    accessibilityLabel: 'Activer les notifications',
  },
};

export const Disabled: Story = {
  args: {
    value: true,
    label: 'Synchronisation automatique',
    disabled: true,
  },
};

function InteractiveSwitchGroup() {
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  return (
    <View style={styles.group}>
      <Switch
        value={priceAlerts}
        onValueChange={setPriceAlerts}
        label="Alertes baisse de prix"
      />
      <Switch
        value={offlineMode}
        onValueChange={setOfflineMode}
        label="Mode hors-ligne (visites en sous-sol)"
        description="Conserve les photos et diagnostics en cache local"
      />
    </View>
  );
}

export const AllStates: Story = {
  render: () => <InteractiveSwitchGroup />,
};

const styles = StyleSheet.create({
  group: {
    gap: 8,
    maxWidth: 380,
  },
});
