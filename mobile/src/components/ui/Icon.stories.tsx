import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon, IconName } from './Icon';

const ALL_ICONS: { name: IconName; label: string }[] = [
  { name: 'add', label: 'Ajouter' },
  { name: 'remove', label: 'Retirer' },
  { name: 'delete', label: 'Supprimer' },
  { name: 'voiceNote', label: 'Note vocale' },
  { name: 'copy', label: 'Copier' },
  { name: 'ai', label: 'IA / crédits' },
  { name: 'back', label: 'Retour' },
  { name: 'edit', label: 'Modifier' },
  { name: 'share', label: 'Partager' },
  { name: 'info', label: 'Information' },
  { name: 'search', label: 'Rechercher' },
  { name: 'expand', label: 'Déplier' },
  { name: 'check', label: 'Valider' },
  { name: 'close', label: 'Fermer' },
  { name: 'properties', label: 'Biens' },
  { name: 'compare', label: 'Comparer' },
  { name: 'visit', label: 'Visite' },
  { name: 'profile', label: 'Profil' },
  { name: 'photo', label: 'Photo' },
  { name: 'pending', label: 'En attente' },
  { name: 'import', label: 'Importer' },
];

const meta: Meta<typeof Icon> = {
  title: 'UI/Icon',
  component: Icon,
  argTypes: {
    name: {
      control: 'select',
      options: ALL_ICONS.map((i) => i.name),
      description: 'Nom du glyphe',
    },
    size: {
      control: 'number',
      description: 'Taille en pixels (défaut 24)',
    },
    color: {
      control: 'color',
      description: 'Couleur du trait',
    },
    strokeWidth: {
      control: 'number',
      description: 'Épaisseur du trait (défaut 1.9)',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Icon>;

export const SingleIcon: Story = {
  args: {
    name: 'ai',
    size: 28,
    color: '#F0B429',
    strokeWidth: 1.9,
  },
};

export const AllIconsGrid: Story = {
  render: () => (
    <View style={styles.grid}>
      {ALL_ICONS.map(({ name, label }) => (
        <View key={name} style={styles.item}>
          <View style={styles.iconBox}>
            <Icon name={name} size={26} color="#1D2B2A" />
          </View>
          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  ),
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    maxWidth: 500,
    justifyContent: 'center',
    padding: 16,
  },
  item: {
    alignItems: 'center',
    width: 80,
    gap: 6,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F7F8F4',
    borderWidth: 1,
    borderColor: '#C9CFC6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    color: '#51605D',
    textAlign: 'center',
    fontFamily: 'system-ui, sans-serif',
  },
});
