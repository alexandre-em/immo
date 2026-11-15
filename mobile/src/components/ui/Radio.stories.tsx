import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StyleSheet, View } from 'react-native';
import { Radio } from './Radio';

const meta: Meta<typeof Radio> = {
  title: 'UI/Radio',
  component: Radio,
  argTypes: {
    selected: {
      control: 'boolean',
    },
    label: {
      control: 'text',
    },
    labelPosition: {
      control: 'select',
      options: ['right', 'left'],
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Radio>;

export const Selected: Story = {
  args: {
    selected: true,
    label: 'Résidence principale',
  },
};

export const Unselected: Story = {
  args: {
    selected: false,
    label: 'Investissement locatif',
  },
};

export const SortRowLabelLeft: Story = {
  args: {
    selected: true,
    label: 'Note pondérée (décroissant)',
    labelPosition: 'left',
  },
};

function InteractiveProjectKindGroup() {
  const [choice, setChoice] = useState<'rp' | 'locatif'>('rp');

  return (
    <View style={styles.group}>
      <Radio
        selected={choice === 'rp'}
        onPress={() => setChoice('rp')}
        label="Résidence principale"
      />
      <Radio
        selected={choice === 'locatif'}
        onPress={() => setChoice('locatif')}
        label="Investissement locatif"
      />
    </View>
  );
}

export const RadioGroup: Story = {
  render: () => <InteractiveProjectKindGroup />,
};

const styles = StyleSheet.create({
  group: {
    gap: 4,
    maxWidth: 380,
  },
});
