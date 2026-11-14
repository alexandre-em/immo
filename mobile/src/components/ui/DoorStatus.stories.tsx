import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DoorStatus, DoorIcon } from './DoorStatus';

const meta: Meta<typeof DoorStatus> = {
  title: 'UI/DoorStatus',
  component: DoorStatus,
  argTypes: {
    status: {
      control: 'select',
      options: ['to_visit', 'visited', 'negotiating', 'offered', 0, 30, 60, 90],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    showLabel: {
      control: 'boolean',
    },
  },
};

export default meta;

type Story = StoryObj<typeof DoorStatus>;

export const Default: Story = {
  args: {
    status: 'to_visit',
    size: 'md',
    showLabel: true,
  },
};

export const AllStatuses: Story = {
  render: () => (
    <View style={storyStyles.columnContainer}>
      <DoorStatus status="to_visit" />
      <DoorStatus status="visited" />
      <DoorStatus status="negotiating" />
      <DoorStatus status="offered" />
    </View>
  ),
};

export const Angles: Story = {
  render: () => (
    <View style={storyStyles.columnContainer}>
      <DoorStatus status={0} />
      <DoorStatus status={30} />
      <DoorStatus status={60} />
      <DoorStatus status={90} />
    </View>
  ),
};

export const Sizes: Story = {
  render: () => (
    <View style={storyStyles.columnContainer}>
      <DoorStatus status="visited" size="sm" />
      <DoorStatus status="visited" size="md" />
      <DoorStatus status="visited" size="lg" />
    </View>
  ),
};

export const IconsOnly: Story = {
  render: () => (
    <View style={storyStyles.rowContainer}>
      <DoorIcon angle={0} />
      <DoorIcon angle={30} />
      <DoorIcon angle={60} />
      <DoorIcon angle={90} />
    </View>
  ),
};

const storyStyles = StyleSheet.create({
  columnContainer: {
    gap: 16,
    padding: 16,
  },
  rowContainer: {
    flexDirection: 'row',
    gap: 16,
    padding: 16,
    alignItems: 'center',
  },
});
