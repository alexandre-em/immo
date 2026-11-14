import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { View, StyleSheet } from 'react-native';
import { Tag } from './Tag';

const meta: Meta<typeof Tag> = {
  title: 'UI/Tag',
  component: Tag,
  decorators: [
    Story => (
      <View style={storyStyles.container}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Tag>;

export const EvaluationTags: Story = {
  render: () => (
    <View style={storyStyles.row}>
      <Tag label="Lumineux" variant="positive" onRemove={() => {}} />
      <Tag label="Calme" variant="positive" onRemove={() => {}} />
      <Tag label="Travaux copro" variant="negative" onRemove={() => {}} />
      <Tag label="Vis-à-vis" variant="negative" onRemove={() => {}} />
      <Tag label="Ajouter un critère" variant="add" onPress={() => {}} />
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
