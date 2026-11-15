import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';

import { ScoreBar } from './ScoreBar';

const meta: Meta<typeof ScoreBar> = {
  title: 'UI/ScoreBar',
  component: ScoreBar,
  argTypes: {
    variant: {
      control: 'select',
      options: ['highlight', 'primary'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof ScoreBar>;

export const WeightedComparison: Story = {
  render: () => (
    <View style={styles.column}>
      <ScoreBar label="5 impasse du Parc" score={86} variant="highlight" />
      <ScoreBar label="12 rue des Lilas" score={74} variant="primary" />
    </View>
  ),
};

export const Rank1Highlight: Story = {
  args: {
    label: '5 impasse du Parc',
    score: 86,
    variant: 'highlight',
  },
};

export const StandardScore: Story = {
  args: {
    label: '12 rue des Lilas',
    score: 74,
    variant: 'primary',
  },
};

const styles = StyleSheet.create({
  column: {
    gap: 14,
  },
});
