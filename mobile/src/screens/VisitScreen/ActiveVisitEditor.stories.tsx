import type { Meta, StoryObj } from '@storybook/react';

import { ActiveVisitEditor } from './ActiveVisitEditor';

const noopAsync = async () => {};

const meta: Meta<typeof ActiveVisitEditor> = {
  title: 'Screens/Visit/ActiveVisitEditor',
  component: ActiveVisitEditor,
  parameters: {
    layout: 'padded',
  },
  args: {
    isSaving: false,
    isUploadingPhoto: false,
    onBack: () => {},
    onOpenFullDetail: () => {},
    onSave: noopAsync,
    onUploadPhoto: noopAsync,
  },
};

export default meta;

type Story = StoryObj<typeof ActiveVisitEditor>;

export const AppartementAvecTravaux: Story = {
  args: {
    property: {
      id: 'p1',
      title: '14 rue de la Paix · T3 lumineux',
      kind: 'apartment',
      address: '14 rue de la Paix',
      postalCode: '69001',
      city: 'Lyon',
      price: 315000,
      surface: 68,
      rooms: 3,
      dpe: 'D',
      status: 'to_visit',
      tags: ['Lumineux'],
      photos: [],
      documents: [],
      notes: [
        'Très belle hauteur sous plafond.',
        '[Points clés] Chauffage central, Double vitrage, Ascenseur',
        '[Travaux] Peinture / murs, Sols / parquet — Estimation : 5 100 € à 7 820 €',
        '[Copropriété] Parties communes propres',
        '[Voisinage] Très calme',
        '[Quartier] Transports proches, Commerces à pied',
      ].join('\n\n'),
    },
  },
};

export const Maison: Story = {
  args: {
    property: {
      id: 'p2',
      title: '8 chemin des Vignes · Maison T4',
      kind: 'house',
      address: '8 chemin des Vignes',
      postalCode: '69130',
      city: 'Écully',
      price: 450000,
      surface: 110,
      rooms: 4,
      dpe: 'C',
      status: 'to_visit',
      tags: [],
      photos: [],
      documents: [],
      notes: '',
    },
  },
};
