import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DPEBadge, DPE_GRADES } from './DPEBadge';

const meta: Meta<typeof DPEBadge> = {
  title: 'UI/DPEBadge',
  component: DPEBadge,
  argTypes: {
    grade: {
      control: 'select',
      options: DPE_GRADES,
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof DPEBadge>;

export const Default: Story = {
  args: {
    grade: 'C',
    size: 'md',
  },
};

export const AllGrades: Story = {
  render: () => (
    <View style={storyStyles.row}>
      {DPE_GRADES.map(grade => (
        <DPEBadge key={grade} grade={grade} size="md" />
      ))}
    </View>
  ),
};

export const Sizes: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <DPEBadge grade="C" size="sm" />
      <DPEBadge grade="C" size="md" />
      <DPEBadge grade="C" size="lg" />
    </View>
  ),
};

const storyStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
  },
});
