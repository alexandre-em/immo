import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { AddressAutocompleteField } from './AddressAutocompleteField';
import type { AddressSuggestion } from '../../../services/addressAutocomplete';

const SAMPLE_SUGGESTIONS: AddressSuggestion[] = [
  {
    id: '1',
    label: '14 Rue de la Paix 69001 Lyon',
    street: '14 Rue de la Paix',
    postalCode: '69001',
    city: 'Lyon',
    latitude: 45.764,
    longitude: 4.8357,
  },
];

function InteractiveStory() {
  const [value, setValue] = useState('14 rue');
  return (
    <AddressAutocompleteField
      value={value}
      onChangeText={setValue}
      onSelectSuggestion={() => {}}
      fetchSuggestions={async () => SAMPLE_SUGGESTIONS}
    />
  );
}

const meta: Meta<typeof AddressAutocompleteField> = {
  title: 'UI/AddressAutocompleteField',
  component: AddressAutocompleteField,
};

export default meta;

type Story = StoryObj<typeof AddressAutocompleteField>;

export const Default: Story = {
  render: () => <InteractiveStory />,
};
