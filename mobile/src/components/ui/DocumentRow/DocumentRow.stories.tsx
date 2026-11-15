import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { DocumentList, DocumentRow } from './DocumentRow';

const meta: Meta<typeof DocumentRow> = {
  title: 'UI/DocumentRow',
  component: DocumentRow,
  argTypes: {
    status: {
      control: 'select',
      options: ['received', 'pending', 'missing'],
    },
  },
};

export default meta;

type Story = StoryObj<typeof DocumentRow>;

export const ChecklistGroup: Story = {
  render: () => (
    <DocumentList>
      <DocumentRow title="PV d'AG 2025" status="received" />
      <DocumentRow title="PV d'AG 2023" status="pending" onImport={() => {}} />
      <DocumentRow
        title="Diagnostic technique global (DTG)"
        status="missing"
        showDivider={false}
        onImport={() => {}}
      />
    </DocumentList>
  ),
};

export const ReceivedItem: Story = {
  args: {
    title: "PV d'AG 2025",
    status: 'received',
    showDivider: false,
  },
};

export const PendingItem: Story = {
  args: {
    title: "PV d'AG 2023",
    status: 'pending',
    showDivider: false,
  },
};

export const MissingItem: Story = {
  args: {
    title: 'Diagnostic technique global (DTG)',
    status: 'missing',
    showDivider: false,
  },
};
