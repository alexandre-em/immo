import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View, StyleSheet } from 'react-native';
import { SegmentedControl, SegmentOption } from './SegmentedControl';

const meta: Meta<typeof SegmentedControl> = {
  title: 'UI/SegmentedControl',
  component: SegmentedControl,
  decorators: [
    Story => (
      <View style={storyStyles.container}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

const transactionOptions: SegmentOption[] = [
  { value: 'buy', label: 'Achat' },
  { value: 'rent', label: 'Location' },
];

const kindOptions: SegmentOption[] = [
  { value: 'all', label: 'Tous' },
  { value: 'apartment', label: 'Appartement' },
  { value: 'house', label: 'Maison' },
];

const statusOptions: SegmentOption[] = [
  { value: 'door_0', label: '0°', badge: 3 },
  { value: 'door_30', label: '30°', badge: 1 },
  { value: 'door_60', label: '60°', badge: 2 },
  { value: 'door_90', label: '90°', badge: 0 },
];

function InteractiveDemo() {
  const [val, setVal] = useState('buy');
  return (
    <SegmentedControl
      value={val}
      onChange={setVal}
      options={transactionOptions}
    />
  );
}

export const Default: Story = {
  render: () => <InteractiveDemo />,
};

function ThreeOptionsDemo() {
  const [val, setVal] = useState('all');
  return (
    <SegmentedControl value={val} onChange={setVal} options={kindOptions} />
  );
}

export const ThreeOptions: Story = {
  render: () => <ThreeOptionsDemo />,
};

function BadgesDemo() {
  const [val, setVal] = useState('door_0');
  return (
    <SegmentedControl value={val} onChange={setVal} options={statusOptions} />
  );
}

export const WithBadges: Story = {
  render: () => <BadgesDemo />,
};

export const Disabled: Story = {
  render: () => (
    <SegmentedControl
      value="buy"
      onChange={() => {}}
      options={transactionOptions}
      disabled
    />
  ),
};

const storyStyles = StyleSheet.create({
  container: {
    padding: 20,
    width: 360,
  },
});
