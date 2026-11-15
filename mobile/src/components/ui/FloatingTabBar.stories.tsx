import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { FloatingTabBar, type MainTabKey } from './FloatingTabBar';

const meta: Meta<typeof FloatingTabBar> = {
  title: 'UI/FloatingTabBar',
  component: FloatingTabBar,
};

export default meta;

type Story = StoryObj<typeof FloatingTabBar>;

const InteractiveNavBar: React.FC<{ initialTab?: MainTabKey }> = ({
  initialTab = 'properties',
}) => {
  const [activeTab, setActiveTab] = useState<MainTabKey>(initialTab);
  return <FloatingTabBar activeTab={activeTab} onTabPress={setActiveTab} />;
};

export const BiensActive: Story = {
  render: () => <InteractiveNavBar initialTab="properties" />,
};

export const ComparateurActive: Story = {
  render: () => <InteractiveNavBar initialTab="compare" />,
};

export const VisiteActive: Story = {
  render: () => <InteractiveNavBar initialTab="visit" />,
};

export const ProfilActive: Story = {
  render: () => <InteractiveNavBar initialTab="profile" />,
};
