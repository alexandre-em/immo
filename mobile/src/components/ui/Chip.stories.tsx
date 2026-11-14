import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View, StyleSheet } from 'react-native';
import { Chip } from './Chip';

const meta: Meta<typeof Chip> = {
  title: 'UI/Chip',
  component: Chip,
  decorators: [
    Story => (
      <View style={storyStyles.container}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Chip>;

function FilterChipsDemo() {
  const [selected, setSelected] = useState<string[]>(['balcon', 'parking']);
  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id],
    );
  };

  return (
    <View style={storyStyles.row}>
      <Chip
        label="Balcon"
        selected={selected.includes('balcon')}
        onPress={() => toggle('balcon')}
      />
      <Chip
        label="Parking"
        selected={selected.includes('parking')}
        onPress={() => toggle('parking')}
      />
      <Chip
        label="Ascenseur"
        selected={selected.includes('ascenseur')}
        onPress={() => toggle('ascenseur')}
      />
      <Chip
        label="Cave"
        selected={selected.includes('cave')}
        onPress={() => toggle('cave')}
      />
    </View>
  );
}

export const FilterChips: Story = {
  render: () => <FilterChipsDemo />,
};

export const WithCount: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <Chip label="Filtres actifs" count={3} selected />
      <Chip label="Documents" count={5} />
    </View>
  ),
};

export const Disabled: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <Chip label="Désactivé" disabled />
    </View>
  ),
};

const storyStyles = StyleSheet.create({
  container: {
    padding: 20,
    width: 360,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
