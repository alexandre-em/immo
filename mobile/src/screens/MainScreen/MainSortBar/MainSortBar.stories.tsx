import type { Meta, StoryObj } from '@storybook/react';
import { MainSortBar } from './MainSortBar';

const meta: Meta<typeof MainSortBar> = {
  title: 'Screens/Main/MainSortBar',
  component: MainSortBar,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof MainSortBar>;

export const Default: Story = {
  args: {
    count: 3,
    sortOrder: 'rank',
  },
};

export const PriceAscending: Story = {
  args: {
    count: 5,
    sortOrder: 'price_asc',
  },
};

export const Empty: Story = {
  args: {
    count: 0,
    sortOrder: 'rank',
  },
};
