import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { SelectField, type SelectOption } from './SelectField';

const PROPERTY_TYPES: readonly SelectOption<
  'appartement' | 'maison' | 'immeuble'
>[] = [
  { label: 'Appartement', value: 'appartement' },
  { label: 'Maison', value: 'maison' },
  { label: 'Immeuble', value: 'immeuble' },
];

const meta: Meta<typeof SelectField> = {
  title: 'UI/SelectField',
  component: SelectField,
};

export default meta;

type Story = StoryObj<typeof SelectField>;

const InteractiveSelect: React.FC<{
  defaultOpen?: boolean;
  disabled?: boolean;
}> = ({ defaultOpen = false, disabled = false }) => {
  const [selected, setSelected] = useState<
    'appartement' | 'maison' | 'immeuble'
  >('appartement');

  return (
    <SelectField
      label="Type de bien"
      options={PROPERTY_TYPES}
      value={selected}
      onValueChange={setSelected}
      defaultOpen={defaultOpen}
      disabled={disabled}
    />
  );
};

export const Closed: Story = {
  render: () => <InteractiveSelect defaultOpen={false} />,
};

export const OpenMenu: Story = {
  render: () => <InteractiveSelect defaultOpen />,
};

export const Disabled: Story = {
  render: () => <InteractiveSelect disabled />,
};
