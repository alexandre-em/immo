import type { Meta, StoryObj } from '@storybook/react';

import { AddPropertyScreen } from './AddPropertyScreen';

const meta: Meta<typeof AddPropertyScreen> = {
  title: 'Screens/AddProperty/AddPropertyScreen',
  component: AddPropertyScreen,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof AddPropertyScreen>;

export const Default: Story = {};
