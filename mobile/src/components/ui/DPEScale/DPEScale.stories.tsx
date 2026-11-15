import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DPEScale } from './DPEScale';
import { DPE_GRADES } from '../DPEBadge';

const meta: Meta<typeof DPEScale> = {
  title: 'UI/DPEScale',
  component: DPEScale,
  argTypes: {
    activeGrade: {
      control: 'select',
      options: [undefined, ...DPE_GRADES],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof DPEScale>;

export const Default: Story = {
  args: {
    activeGrade: 'C',
    size: 'md',
  },
};

export const ActiveA: Story = {
  args: {
    activeGrade: 'A',
    size: 'md',
  },
};

export const ActiveD: Story = {
  args: {
    activeGrade: 'D',
    size: 'md',
  },
};

export const AllActive: Story = {
  render: () => (
    <View style={storyStyles.container}>
      <DPEScale size="md" />
    </View>
  ),
};

const storyStyles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
