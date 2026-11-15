import type { Meta, StoryObj } from '@storybook/react';

import { PriceRuler } from './PriceRuler';

const meta: Meta<typeof PriceRuler> = {
  title: 'UI/PriceRuler',
  component: PriceRuler,
};

export default meta;

type Story = StoryObj<typeof PriceRuler>;

export const AboveSector: Story = {
  args: {
    propertyPricePerSqm: 4597,
    sectorPricePerSqm: 4250,
  },
};

export const BelowSector: Story = {
  args: {
    propertyPricePerSqm: 3890,
    sectorPricePerSqm: 4250,
  },
};
