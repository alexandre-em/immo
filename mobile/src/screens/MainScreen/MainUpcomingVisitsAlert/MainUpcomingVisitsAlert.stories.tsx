import type { Meta, StoryObj } from '@storybook/react';
import { MainUpcomingVisitsAlert } from './MainUpcomingVisitsAlert';

const meta: Meta<typeof MainUpcomingVisitsAlert> = {
  title: 'Screens/Main/MainUpcomingVisitsAlert',
  component: MainUpcomingVisitsAlert,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    onPress: { action: 'pressed' },
    onDismiss: { action: 'dismissed' },
  },
};

export default meta;

type Story = StoryObj<typeof MainUpcomingVisitsAlert>;

export const Default: Story = {
  args: {
    count: 2,
    nextPropertyTitle: '12 rue des Lilas, Lyon 6e',
    nextVisitAt: '2026-11-20T14:30:00.000Z',
    onPress: () => {},
    onDismiss: () => {},
  },
};

export const SingleVisit: Story = {
  args: {
    count: 1,
    nextPropertyTitle: '5 impasse du Parc, Villeurbanne',
    nextVisitAt: '2026-11-18T10:00:00.000Z',
    onPress: () => {},
    onDismiss: () => {},
  },
};
