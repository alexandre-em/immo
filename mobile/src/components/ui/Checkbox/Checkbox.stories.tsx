import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StyleSheet, View } from 'react-native';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'UI/Checkbox',
  component: Checkbox,
  argTypes: {
    checked: {
      control: 'boolean',
    },
    status: {
      control: 'select',
      options: ['unchecked', 'checked', 'pending'],
      description: 'Statut visuel (décoché, coché ou en attente)',
    },
    label: {
      control: 'text',
    },
    sublabel: {
      control: 'text',
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Checked: Story = {
  args: {
    checked: true,
    label: 'Diagnostic DPE fourni',
  },
};

export const Unchecked: Story = {
  args: {
    checked: false,
    label: 'Règlement de copropriété',
  },
};

export const Pending: Story = {
  args: {
    status: 'pending',
    label: 'PV des 3 dernières AG',
    sublabel: 'Demandé à l’agence · il y a 3 j',
  },
};

function InteractiveDocumentChecklist() {
  const [dpe, setDpe] = useState(true);
  const [copro, setCopro] = useState(false);

  return (
    <View style={styles.list}>
      <Checkbox
        checked={dpe}
        onPress={setDpe}
        label="Diagnostic DPE fourni"
        sublabel="Reçu · PDF · 2,4 Mo"
      />
      <Checkbox
        status="pending"
        label="PV des 3 dernières AG"
        sublabel="Demandé à l’agence · il y a 3 j"
      />
      <Checkbox
        checked={copro}
        onPress={setCopro}
        label="Règlement de copropriété"
        sublabel="Manquant · bloquant avant offre"
      />
    </View>
  );
}

export const DocumentListSample: Story = {
  render: () => <InteractiveDocumentChecklist />,
};

const styles = StyleSheet.create({
  list: {
    gap: 8,
    maxWidth: 380,
  },
});
