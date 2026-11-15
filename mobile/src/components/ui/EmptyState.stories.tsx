import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { AnalysisLoader, EmptyState, PropertyCardSkeleton } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'UI/EmptyState & Loaders',
  component: EmptyState,
};

export default meta;

type Story = StoryObj<typeof EmptyState>;

export const EmptyPropertiesList: Story = {
  args: {
    title: "Aucun bien pour l'instant",
    description:
      'Ajoutez votre premier bien pour suivre vos visites et vos documents.',
    actionLabel: 'Ajouter un bien',
  },
};

export const AIAnalysisInProgress: Story = {
  render: () => <AnalysisLoader title="Lecture du PV d'AG 2025" />,
};

export const ListLoadingSkeleton: Story = {
  render: () => <PropertyCardSkeleton />,
};
