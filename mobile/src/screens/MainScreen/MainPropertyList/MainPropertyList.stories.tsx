import type { Meta, StoryObj } from '@storybook/react';
import type { Property } from '../../../types/property';
import { MainPropertyList } from './MainPropertyList';

const mockProperties: Property[] = [
  {
    id: 'p1',
    title: '12 rue des Lilas',
    city: 'Lyon 6e',
    price: 285000,
    rooms: 3,
    surface: 62,
    status: 'visited',
    tags: [],
    photos: [],
    documents: [
      { id: 'd1', category: 'diag', label: 'DPE' },
      { id: 'd2', category: 'diag', label: 'Amiante' },
      { id: 'd3', category: 'diag', label: 'Plomb' },
      { id: 'd4', category: 'copro', label: 'PV AG' },
    ],
  },
  {
    id: 'p2',
    title: '5 impasse du Parc',
    city: 'Villeurbanne',
    price: 410000,
    rooms: 4,
    surface: 98,
    status: 'negotiating',
    tags: [],
    photos: [],
    documents: [],
  },
];

const meta: Meta<typeof MainPropertyList> = {
  title: 'Screens/Main/MainPropertyList',
  component: MainPropertyList,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    onSelectProperty: { action: 'selectProperty' },
    onClearFilter: { action: 'clearFilter' },
    onAddProperty: { action: 'addProperty' },
  },
};

export default meta;

type Story = StoryObj<typeof MainPropertyList>;

export const Default: Story = {
  args: {
    properties: mockProperties,
    sortOrder: 'rank',
    onSelectProperty: () => {},
  },
};

export const Empty: Story = {
  args: {
    properties: [],
    sortOrder: 'rank',
    onAddProperty: () => {},
  },
};

export const FilteredEmpty: Story = {
  args: {
    properties: [],
    sortOrder: 'rank',
    isFiltered: true,
    onClearFilter: () => {},
  },
};
