import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PlaceholderImage } from './PlaceholderImage';

const meta: Meta<typeof PlaceholderImage> = {
  title: 'UI/PlaceholderImage',
  component: PlaceholderImage,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'banner'],
    },
    borderRadius: {
      control: 'number',
    },
  },
};

export default meta;

type Story = StoryObj<typeof PlaceholderImage>;

export const Default: Story = {
  args: {
    size: 'md',
    borderRadius: 14,
  },
};

export const Sizes: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <PlaceholderImage size="sm" />
      <PlaceholderImage size="md" />
      <PlaceholderImage size="lg" />
    </View>
  ),
};

export const Banner: Story = {
  render: () => (
    <View style={storyStyles.bannerContainer}>
      <PlaceholderImage size="banner" />
    </View>
  ),
};

const storyStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
  },
  bannerContainer: {
    width: 320,
    padding: 16,
  },
});
