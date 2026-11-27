import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { NegotiationScreen } from './NegotiationScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  properties: {
    ...baseState.properties,
    ids: ['p1'],
    items: {
      p1: {
        id: 'p1',
        title: '14 rue de la Paix · T3 lumineux',
        price: 320000,
        status: 'negotiating',
        tags: [],
        photos: [],
        documents: [],
      },
    },
  },
});

const meta: Meta<typeof NegotiationScreen> = {
  title: 'Screens/Negotiation/NegotiationScreen',
  component: NegotiationScreen,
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

type Story = StoryObj<typeof NegotiationScreen>;

export const Default: Story = {
  args: {
    route: {
      key: 'Negotiation-story',
      name: 'Negotiation',
      params: { propertyId: 'p1' },
    },
  },
};
