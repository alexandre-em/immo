import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

interface PhotoGridProps {
  photos: string[];
  onAdd: () => void;
}

export function PhotoGrid({ photos, onAdd }: PhotoGridProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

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

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    grid: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    tile: {
      flexBasis: '31%',
      aspectRatio: 1,
      borderRadius: radius.sm,
      backgroundColor: colors.surface2,
    },
    addTile: {
      flexBasis: '31%',
      aspectRatio: 1,
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: colors.line,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
    },
    addGlyph: {
      fontSize: 22,
      color: colors.inkMuted,
      lineHeight: 26,
      includeFontPadding: false,
      textAlign: 'center',
      textAlignVertical: 'center',
    },
  });
