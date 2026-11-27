import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { PropertyDetailScreen } from './PropertyDetailScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  properties: {
    ...baseState.properties,
    ids: ['p1'],
    items: {
      p1: {
        id: 'p1',
        title: '14 rue de la Paix · T3 lumineux',
        city: 'Lyon',
        price: 320000,
        surface: 68,
        rooms: 3,
        status: 'visited',
        dpe: 'C',
        tags: [],
        photos: [],
        documents: [],
      },
    },
  },
});

const meta: Meta<typeof PropertyDetailScreen> = {
  title: 'Screens/PropertyDetail/PropertyDetailScreen',
  component: PropertyDetailScreen,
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

type Story = StoryObj<typeof PropertyDetailScreen>;

export const Default: Story = {
  args: {
    route: {
      key: 'PropertyDetail-story',
      name: 'PropertyDetail',
      params: { propertyId: 'p1' },
    },
  },
};
