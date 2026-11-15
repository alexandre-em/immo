import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyRankBadge } from './KeyRankBadge';

const meta: Meta<typeof KeyRankBadge> = {
  title: 'UI/KeyRankBadge',
  component: KeyRankBadge,
  argTypes: {
    rank: {
      control: 'number',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof KeyRankBadge>;

export const FirstRankGold: Story = {
  args: {
    rank: 1,
    size: 'md',
  },
};

export const PodiumAndPrimary: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <KeyRankBadge rank={1} size="md" />
      <KeyRankBadge rank={2} size="md" />
      <KeyRankBadge rank={3} size="md" />
      <KeyRankBadge rank={4} size="md" />
      <KeyRankBadge rank={5} size="md" />
    </View>
  ),
};

export const Sizes: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <KeyRankBadge rank={1} size="sm" />
      <KeyRankBadge rank={1} size="md" />
      <KeyRankBadge rank={1} size="lg" />
    </View>
  ),
};

const storyStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
});
