import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { AddPropertyScreen } from './AddPropertyScreen';

const sampleStore = createAppStore();

const meta: Meta<typeof AddPropertyScreen> = {
  title: 'Screens/AddProperty/AddPropertyScreen',
  component: AddPropertyScreen,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    Story => (
      <Provider store={sampleStore}>
        <Story />
      </Provider>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof AddPropertyScreen>;

export const Default: Story = {};
