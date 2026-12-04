import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { ProfileScreen } from './ProfileScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  credits: { ...baseState.credits, balance: 4, isAdFree: false },
});

const meta: Meta<typeof ProfileScreen> = {
  title: 'Screens/Profile/ProfileScreen',
  component: ProfileScreen,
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

type Story = StoryObj<typeof ProfileScreen>;

export const Default: Story = {};
