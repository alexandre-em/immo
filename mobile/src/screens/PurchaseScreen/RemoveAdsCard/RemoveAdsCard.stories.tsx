import type { Meta, StoryObj } from '@storybook/react';
import { RemoveAdsCard } from './RemoveAdsCard';
const meta: Meta<typeof RemoveAdsCard> = {
  title: 'Screens/Purchase/RemoveAdsCard',
  component: RemoveAdsCard,
  parameters: { layout: 'fullscreen' },
  argTypes: { onPurchase: { action: 'purchased' } },
};
export default meta;
type Story = StoryObj<typeof RemoveAdsCard>;
export const Default: Story = {
  args: { isAdFree: false, onPurchase: () => {} },
};
export const AdFree: Story = { args: { isAdFree: true } };
