import type { Meta, StoryObj } from '@storybook/react';
import { MainMissingDocsAlert } from './MainMissingDocsAlert';

const meta: Meta<typeof MainMissingDocsAlert> = {
  title: 'Screens/Main/MainMissingDocsAlert',
  component: MainMissingDocsAlert,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    onPress: { action: 'pressed' },
    onDismiss: { action: 'dismissed' },
  },
};

export default meta;

type Story = StoryObj<typeof MainMissingDocsAlert>;

export const Default: Story = {
  args: {
    propertiesCount: 2,
    missingDocumentsCount: 5,
    onPress: () => {},
    onDismiss: () => {},
  },
};

export const Singular: Story = {
  args: {
    propertiesCount: 1,
    missingDocumentsCount: 1,
    onPress: () => {},
    onDismiss: () => {},
  },
};
