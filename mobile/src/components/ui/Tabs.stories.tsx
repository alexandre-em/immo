import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { Tabs, type TabItem } from './Tabs';

type PropertyDetailTabKey =
  | 'summary'
  | 'documents'
  | 'finances'
  | 'negotiation';

const PROPERTY_DETAIL_TABS: readonly TabItem<PropertyDetailTabKey>[] = [
  { key: 'summary', label: 'Résumé' },
  { key: 'documents', label: 'Documents' },
  { key: 'finances', label: 'Finances' },
  { key: 'negotiation', label: 'Négociation', accent: true },
];

const meta: Meta<typeof Tabs> = {
  title: 'UI/Tabs',
  component: Tabs,
};

export default meta;

type Story = StoryObj<typeof Tabs>;

const InteractivePropertyTabs: React.FC<{
  initialKey?: PropertyDetailTabKey;
}> = ({ initialKey = 'documents' }) => {
  const [activeKey, setActiveKey] = useState<PropertyDetailTabKey>(initialKey);

  return (
    <Tabs
      items={PROPERTY_DETAIL_TABS}
      activeKey={activeKey}
      onSelect={setActiveKey}
    />
  );
};

export const PropertyDetailTabs: Story = {
  render: () => <InteractivePropertyTabs initialKey="documents" />,
};
