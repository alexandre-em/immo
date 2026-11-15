import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { Stepper } from './Stepper';

const meta: Meta<typeof Stepper> = {
  title: 'UI/Stepper',
  component: Stepper,
  argTypes: {
    disabled: {
      control: 'boolean',
    },
  },
};

export default meta;

type Story = StoryObj<typeof Stepper>;

const InteractiveStepper: React.FC<{
  initialValue?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
}> = ({ initialValue = 3, min = 1, max = 10, disabled = false }) => {
  const [rooms, setRooms] = useState(initialValue);
  return (
    <Stepper
      label="Nombre de pièces"
      value={rooms}
      min={min}
      max={max}
      disabled={disabled}
      onChange={setRooms}
    />
  );
};

export const Default: Story = {
  render: () => <InteractiveStepper initialValue={3} />,
};

export const AtMinimum: Story = {
  render: () => <InteractiveStepper initialValue={1} min={1} max={10} />,
};

export const Disabled: Story = {
  render: () => <InteractiveStepper initialValue={3} disabled />,
};
