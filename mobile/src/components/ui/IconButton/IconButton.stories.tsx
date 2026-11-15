import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';

import { IconButton } from './IconButton';
import { FAB } from '../FAB';

const meta: Meta<typeof IconButton> = {
  title: 'UI/IconButton & FAB',
  component: IconButton,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'round', 'ghost'],
    },
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;

type Story = StoryObj<typeof IconButton>;

export const Default: Story = {
  args: {
    icon: 'back',
    accessibilityLabel: 'Retour',
    variant: 'default',
    disabled: false,
  },
};

export const RoundOnPhoto: Story = {
  args: {
    icon: 'back',
    accessibilityLabel: 'Retour sur la photo',
    variant: 'round',
  },
};

export const GhostHeader: Story = {
  args: {
    icon: 'back',
    accessibilityLabel: 'Retour',
    variant: 'ghost',
  },
};

const GalleryStory: React.FC = () => (
  <View style={styles.row}>
    <IconButton icon="back" accessibilityLabel="Retour" />
    <IconButton icon="edit" accessibilityLabel="Modifier" />
    <IconButton icon="share" accessibilityLabel="Partager" />
    <IconButton
      icon="back"
      variant="round"
      accessibilityLabel="Retour sur la photo"
    />
    <FAB accessibilityLabel="Ajouter un bien" />
  </View>
);

export const AllIconButtonsAndFAB: Story = {
  render: () => <GalleryStory />,
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
});
