import type { Meta, StoryObj } from '@storybook/react';

import { Dialog } from './Dialog';

const meta: Meta<typeof Dialog> = {
  title: 'UI/Dialog',
  component: Dialog,
  argTypes: {
    confirmVariant: {
      control: 'select',
      options: ['destructive', 'primary', 'accent'],
    },
    visible: {
      control: 'boolean',
    },
  },
};

export default meta;

type Story = StoryObj<typeof Dialog>;

export const DeleteConfirmation: Story = {
  args: {
    visible: true,
    title: 'Supprimer ce bien ?',
    description:
      'La fiche, les photos et les documents de 12 rue des Lilas seront supprimés. Cette action est définitive.',
    cancelLabel: 'Annuler',
    confirmLabel: 'Supprimer',
    confirmVariant: 'destructive',
  },
};

export const PrimaryConfirmation: Story = {
  args: {
    visible: true,
    title: 'Lancer l’analyse IA ?',
    description: 'Cette analyse consommera 1 crédit sur votre solde actuel.',
    cancelLabel: 'Annuler',
    confirmLabel: 'Confirmer',
    confirmVariant: 'primary',
  },
};
