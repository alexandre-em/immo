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
        kind: 'apartment',
        postalCode: '69001',
        city: 'Lyon',
        price: 315000,
        surface: 68,
        rooms: 3,
        status: 'to_visit',
        nextVisitAt: '2026-12-10T10:00:00.000Z',
        tags: [],
        photos: [],
        documents: [],
      },
    },
  },
});

const emptyStore = createAppStore();

const meta: Meta<typeof VisitScreen> = {
  title: 'Screens/Visit/VisitScreen',
  component: VisitScreen,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof VisitScreen>;

export const Default: Story = {
  decorators: [
    Story => (
      <Provider store={sampleStore}>
        <Story />
      </Provider>
    ),
  ],
};

export const Empty: Story = {
  decorators: [
    Story => (
      <Provider store={emptyStore}>
        <Story />
      </Provider>
    ),
  ],
};
