import type { Meta, StoryObj } from '@storybook/react';
import { MainHeader } from './MainHeader';

const meta: Meta<typeof MainHeader> = {
  title: 'Screens/Main/MainHeader',
  component: MainHeader,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof MainHeader>;

export const Default: Story = {
  args: {
    userName: 'Alexandre',
    title: 'Mes biens',
    credits: 12,
  },
};

export const LowCredits: Story = {
  args: {
    userName: 'Camille',
    title: 'Mes biens',
    credits: 1,
  },
};
