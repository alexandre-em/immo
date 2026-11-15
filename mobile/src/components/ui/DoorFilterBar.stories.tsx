import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { StyleSheet, View } from 'react-native';
import { DoorFilterBar, DoorFilterStage } from './DoorFilterBar';

const meta: Meta<typeof DoorFilterBar> = {
  title: 'UI/DoorFilterBar',
  component: DoorFilterBar,
  argTypes: {
    selectedStage: {
      control: 'select',
      options: [null, 'to_visit', 'visited', 'negotiating', 'offered'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof DoorFilterBar>;

export const Default: Story = {
  args: {
    counts: {
      to_visit: 2,
      visited: 3,
      negotiating: 1,
      offered: 0,
    },
    selectedStage: null,
  },
};

export const FilteredVisited: Story = {
  args: {
    counts: {
      to_visit: 2,
      visited: 3,
      negotiating: 1,
      offered: 0,
    },
    selectedStage: 'visited',
  },
};

function InteractiveDoorFilterDemo() {
  const [selectedStage, setSelectedStage] = useState<DoorFilterStage | null>(
    null,
  );

  return (
    <View style={styles.wrapper}>
      <DoorFilterBar
        counts={{
          to_visit: 2,
          visited: 3,
          negotiating: 1,
          offered: 0,
        }}
        selectedStage={selectedStage}
        onSelectStage={setSelectedStage}
      />
    </View>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveDoorFilterDemo />,
};

const styles = StyleSheet.create({
  wrapper: {
    maxWidth: 420,
  },
});
