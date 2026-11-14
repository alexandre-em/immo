import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CreditsButton } from './CreditsButton';

const meta: Meta<typeof CreditsButton> = {
  title: 'UI/CreditsButton',
  component: CreditsButton,
  argTypes: {
    credits: {
      control: 'number',
    },
    size: {
      control: 'select',
      options: ['sm', 'md'],
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;

type Story = StoryObj<typeof CreditsButton>;

export const Default: Story = {
  args: {
    credits: 12,
    size: 'md',
    disabled: false,
  },
};

export const SingleCredit: Story = {
  args: {
    credits: 1,
    size: 'md',
  },
};

export const ZeroCredits: Story = {
  args: {
    credits: 0,
    size: 'md',
  },
};

export const Sizes: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <CreditsButton credits={12} size="sm" />
      <CreditsButton credits={12} size="md" />
    </View>
  ),
};

export const Disabled: Story = {
  args: {
    credits: 5,
    size: 'md',
    disabled: true,
  },
};

const storyStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
});
