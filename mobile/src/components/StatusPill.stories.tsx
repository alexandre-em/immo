import type { Meta, StoryObj } from '@storybook/react';
import { StatusPill } from './StatusPill';

const meta: Meta<typeof StatusPill> = {
  title: 'Components/StatusPill',
  component: StatusPill,
  argTypes: {
    status: {
      control: 'select',
      options: ['to_visit', 'visited', 'negotiating', 'abandoned'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof StatusPill>;

export const ToVisit: Story = {
  args: {
    status: 'to_visit',
  },
};

export const Visited: Story = {
  args: {
    status: 'visited',
  },
};

export const Negotiating: Story = {
  args: {
    status: 'negotiating',
  },
};

export const Abandoned: Story = {
  args: {
    status: 'abandoned',
  },
};
