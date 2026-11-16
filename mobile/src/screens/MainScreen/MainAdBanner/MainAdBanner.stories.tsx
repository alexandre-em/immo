import type { Meta, StoryObj } from '@storybook/react';
import { MainAdBanner } from './MainAdBanner';

const meta: Meta<typeof MainAdBanner> = {
  title: 'Screens/Main/MainAdBanner',
  component: MainAdBanner,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    onPress: { action: 'pressed' },
  },
};

export default meta;

type Story = StoryObj<typeof MainAdBanner>;

export const Default: Story = {
  args: {
    priceLabel: '4,99 €',
    onPress: () => {},
  },
};
