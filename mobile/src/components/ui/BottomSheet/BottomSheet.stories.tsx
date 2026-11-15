import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';

import { BottomSheet } from './BottomSheet';
import { Button } from '../Button';
import { Radio } from '../Radio';

const SortBottomSheetDemo: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState<'score' | 'price' | 'recent'>(
    'score',
  );

  const handleSelectScore = useCallback(() => setSelected('score'), []);
  const handleSelectPrice = useCallback(() => setSelected('price'), []);
  const handleSelectRecent = useCallback(() => setSelected('recent'), []);
  const handleReset = useCallback(() => setSelected('score'), []);
  const handleClose = useCallback(() => setVisible(false), []);
  const handleReopen = useCallback(() => setVisible(true), []);

  if (!visible) {
    return (
      <View style={styles.reopenContainer}>
        <Button
          title="Rouvrir le BottomSheet"
          variant="primary"
          onPress={handleReopen}
        />
      </View>
    );
  }

  return (
    <BottomSheet
      title="Trier les portes"
      actionLabel="Effacer"
      onActionPress={handleReset}
      onClose={handleClose}
    >
      <View style={styles.optionsList}>
        <Radio
          label="Meilleur score"
          selected={selected === 'score'}
          onPress={handleSelectScore}
          labelPosition="left"
        />
        <Radio
          label="Prix au m² croissant"
          selected={selected === 'price'}
          onPress={handleSelectPrice}
          labelPosition="left"
        />
        <Radio
          label="Ajoutés récemment"
          selected={selected === 'recent'}
          onPress={handleSelectRecent}
          labelPosition="left"
        />
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  optionsList: {
    gap: 10,
  },
  reopenContainer: {
    padding: 24,
    alignItems: 'center',
  },
});

const meta: Meta<typeof BottomSheet> = {
  title: 'UI/BottomSheet',
  component: BottomSheet,
  argTypes: {
    visible: {
      control: 'boolean',
    },
    swipeToClose: {
      control: 'boolean',
    },
    expandable: {
      control: 'boolean',
    },
  },
};

export default meta;

type Story = StoryObj<typeof BottomSheet>;

export const SortDoorsSheet: Story = {
  render: () => <SortBottomSheetDemo />,
};

export const DefaultExpanded: Story = {
  args: {
    visible: true,
    defaultExpanded: true,
    title: 'Trier les portes (agrandi)',
    actionLabel: 'Effacer',
  },
};
