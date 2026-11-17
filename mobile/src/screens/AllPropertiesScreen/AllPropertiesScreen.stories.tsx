import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { AllPropertiesScreen } from './AllPropertiesScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  properties: {
    ...baseState.properties,
    items: {
      p1: {
        id: 'p1',
        title: '12 rue des Lilas',
        status: 'visited',
        tags: [],
        photos: [],
        documents: [],
      },
      p2: {
        id: 'p2',
        title: '5 impasse du Parc',
        status: 'negotiating',
        tags: [],
        photos: [],
        documents: [],
      },
      p3: {
        id: 'p3',
        title: '48 avenue Foch',
        status: 'to_visit',
        tags: [],
        photos: [],
        documents: [],
      },
    },
    ids: ['p1', 'p2', 'p3'],
  },
});

const meta: Meta<typeof AllPropertiesScreen> = {
  title: 'Screens/AllProperties/AllPropertiesScreen',
  component: AllPropertiesScreen,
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

type Story = StoryObj<typeof AllPropertiesScreen>;

export const Default: Story = {};
