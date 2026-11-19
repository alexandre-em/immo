import type { Meta, StoryObj } from '@storybook/react';

import { CreditPacksSection } from './CreditPacksSection';

const meta: Meta<typeof CreditPacksSection> = {
  title: 'Screens/Purchase/CreditPacksSection',
  component: CreditPacksSection,
};

export default meta;

type Story = StoryObj<typeof CreditPacksSection>;

export const Default: Story = {};
