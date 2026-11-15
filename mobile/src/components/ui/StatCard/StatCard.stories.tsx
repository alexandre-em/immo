import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';

import { StatCard } from './StatCard';

const meta: Meta<typeof StatCard> = {
  title: 'UI/StatCard',
  component: StatCard,
  argTypes: {
    tone: {
      control: 'select',
      options: ['default', 'good', 'warning', 'danger'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof StatCard>;

export const PricePerSqm: Story = {
  args: {
    value: '4 597 €',
    label: 'Prix au m²',
    tone: 'default',
  },
};

export const SectorGapHigh: Story = {
  args: {
    value: '+8 %',
    label: 'Écart avec le secteur',
    tone: 'danger',
  },
};

export const KeyFiguresPair: Story = {
  render: () => (
    <View style={styles.row}>
      <StatCard value="4 597 €" label="Prix au m²" />
      <StatCard value="+8 %" label="Écart avec le secteur" tone="danger" />
    </View>
  ),
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 16,
  },
});
