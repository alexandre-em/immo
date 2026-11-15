import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { PaginationDots } from './PaginationDots';

const meta: Meta<typeof PaginationDots> = {
  title: 'UI/PaginationDots',
  component: PaginationDots,
};

export default meta;

type Story = StoryObj<typeof PaginationDots>;

const InteractivePagination: React.FC<{ showLabel?: boolean }> = ({
  showLabel = true,
}) => {
  const [current, setCurrent] = useState(0);
  return (
    <PaginationDots
      total={5}
      currentIndex={current}
      showLabel={showLabel}
      onSelectIndex={setCurrent}
    />
  );
};

export const WithLabel: Story = {
  render: () => <InteractivePagination showLabel />,
};

export const DotsOnly: Story = {
  render: () => <InteractivePagination showLabel={false} />,
};
