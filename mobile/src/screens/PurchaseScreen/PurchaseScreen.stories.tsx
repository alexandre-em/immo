import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { PurchaseScreen } from './PurchaseScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  credits: {
    ...baseState.credits,
    balance: 12,
  },
});

const meta: Meta<typeof PurchaseScreen> = {
  title: 'Screens/Purchase/PurchaseScreen',
  component: PurchaseScreen,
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

type Story = StoryObj<typeof PurchaseScreen>;

export const Default: Story = {};
