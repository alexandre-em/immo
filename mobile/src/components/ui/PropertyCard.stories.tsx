import type { Meta, StoryObj } from '@storybook/react';

import { PropertyCard } from './PropertyCard';

const meta: Meta<typeof PropertyCard> = {
  title: 'UI/PropertyCard',
  component: PropertyCard,
};

export default meta;

type Story = StoryObj<typeof PropertyCard>;

export const Rank1Visited: Story = {
  args: {
    address: '12 rue des Lilas, Lyon 6e',
    subtitle: 'Appartement · 3 pièces · 62 m²',
    price: '285 000 €',
    status: 'visited',
    rank: 1,
    documentsReceived: 4,
    documentsPending: 1,
    documentsTotal: 7,
    transactionType: 'Achat',
  },
};

export const Rank2Negotiating: Story = {
  args: {
    address: '5 impasse du Parc, Lyon 3e',
    subtitle: 'Appartement · 4 pièces · 78 m²',
    price: '340 000 €',
    status: 'negotiating',
    rank: 2,
    documentsReceived: 6,
    documentsPending: 0,
    documentsTotal: 7,
    transactionType: 'Achat',
  },
};

export const RentalToVisit: Story = {
  args: {
    address: '8 quai Saint- Antoine, Lyon 2e',
    subtitle: 'Appartement · 2 pièces · 45 m²',
    price: '1 150 € / mois',
    status: 'to_visit',
    documentsReceived: 2,
    documentsPending: 1,
    documentsTotal: 5,
    transactionType: 'Location',
  },
};
