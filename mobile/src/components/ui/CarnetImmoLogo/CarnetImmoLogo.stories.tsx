import type { Meta, StoryObj } from '@storybook/react';
import { CarnetImmoLogo } from './CarnetImmoLogo';

const meta: Meta<typeof CarnetImmoLogo> = {
  title: 'UI/CarnetImmoLogo',
  component: CarnetImmoLogo,
};

export default meta;

type Story = StoryObj<typeof CarnetImmoLogo>;

export const Default: Story = {
  args: {
    size: 38,
  },
};

export const Large: Story = {
  args: {
    size: 72,
  },
};
