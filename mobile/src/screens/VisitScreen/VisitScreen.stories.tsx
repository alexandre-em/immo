import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { VisitScreen } from './VisitScreen';

const baseState = createAppStore().getState();
const sampleStore = createAppStore({
  properties: {
    ...baseState.properties,
    ids: ['p1'],
    items: {
      p1: {
        id: 'p1',
        title: '14 rue de la Paix · T3 lumineux',
        postalCode: '69001',
        city: 'Lyon',
        status: 'to_visit',
        tags: [],
        photos: [],
        documents: [],
      },
    },
  },
});

const meta: Meta<typeof VisitScreen> = {
  title: 'Screens/Visit/VisitScreen',
  component: VisitScreen,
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

type Story = StoryObj<typeof VisitScreen>;

export const Default: Story = {};
