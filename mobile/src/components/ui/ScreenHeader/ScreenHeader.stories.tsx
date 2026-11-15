import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { ScreenHeader } from './ScreenHeader';
import { CreditsButton } from '../CreditsButton';

const meta: Meta<typeof ScreenHeader> = {
  title: 'UI/ScreenHeader',
  component: ScreenHeader,
};

export default meta;

type Story = StoryObj<typeof ScreenHeader>;

export const AIAnalysisHeader: Story = {
  render: () => (
    <ScreenHeader
      title="Analyse IA"
      subtitle="12 rue des Lilas, Lyon 6e"
      onBack={() => {}}
      rightAction={<CreditsButton credits={12} />}
    />
  ),
};

export const SimpleBackHeader: Story = {
  args: {
    title: 'Ajouter un bien',
    onBack: () => {},
  },
};
