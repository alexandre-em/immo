import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { RangeSlider } from './RangeSlider';

const meta: Meta<typeof RangeSlider> = {
  title: 'UI/RangeSlider',
  component: RangeSlider,
};

export default meta;

type Story = StoryObj<typeof RangeSlider>;

const InteractiveBudgetSlider: React.FC<{ disabled?: boolean }> = ({
  disabled = false,
}) => {
  const [range, setRange] = useState<[number, number]>([250000, 400000]);

  return (
    <RangeSlider
      label="Budget"
      min={150000}
      max={500000}
      step={10000}
      low={range[0]}
      high={range[1]}
      disabled={disabled}
      onChange={setRange}
    />
  );
};

export const Default: Story = {
  render: () => <InteractiveBudgetSlider />,
};

export const Disabled: Story = {
  render: () => <InteractiveBudgetSlider disabled />,
};
