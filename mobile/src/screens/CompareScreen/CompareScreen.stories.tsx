import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { CompareScreen } from './CompareScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  properties: {
    ...baseState.properties,
    ids: ['p1', 'p2'],
    items: {
      p1: {
        id: 'p1',
        title: '14 rue de la Paix',
        price: 320000,
        surface: 68,
        rooms: 3,
        status: 'visited',
        dpe: 'C',
        tags: [],
        photos: [],
        documents: [],
      },
      p2: {
        id: 'p2',
        title: '8 avenue Jean Jaurès',
        price: 295000,
        surface: 72,
        rooms: 3,
        status: 'negotiating',
        dpe: 'D',
        tags: [],
        photos: [],
        documents: [],
      },
    },
  },
});

const meta: Meta<typeof CompareScreen> = {
  title: 'Screens/Compare/CompareScreen',
  component: CompareScreen,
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

type Story = StoryObj<typeof CompareScreen>;

export const Default: Story = {};
