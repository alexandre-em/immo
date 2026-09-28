import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

interface PhotoGridProps {
  photos: string[];
  onAdd: () => void;
}

export function PhotoGrid({ photos, onAdd }: PhotoGridProps) {
  return (
    <View style={styles.grid}>
      {photos.map(uri => (
        <Image key={uri} source={{ uri }} style={styles.tile} />
      ))}
      <Pressable
        accessibilityLabel="Ajouter photo ou vidéo"
        onPress={onAdd}
        style={styles.addTile}
      >
        <Text style={styles.addGlyph}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
  },
  addTile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addGlyph: { fontSize: 22, color: colors.inkMuted },
});
