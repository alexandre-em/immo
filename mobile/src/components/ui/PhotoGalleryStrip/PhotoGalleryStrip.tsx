import React, { memo } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';

import { radius, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface PhotoGalleryStripProps {
  photos: string[];
  testID?: string;
}

/**
 * Bande horizontale de miniatures pour afficher les photos d'un bien.
 */
export const PhotoGalleryStrip = memo<PhotoGalleryStripProps>(
  ({ photos, testID = 'photo-gallery-strip' }) => {
    const colors = useThemeColors();

    if (photos.length === 0) {
      return null;
    }

    return (
      <ScrollView
        testID={testID}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {photos.map((uri, index) => (
          <View
            key={`${uri}-${index}`}
            style={[
              styles.thumbWrap,
              { borderColor: colors.trait, backgroundColor: colors.crepi },
            ]}
          >
            <Image
              testID={`photo-gallery-item-${index}`}
              source={{ uri }}
              style={styles.thumb}
              resizeMode="cover"
            />
          </View>
        ))}
      </ScrollView>
    );
  },
);

PhotoGalleryStrip.displayName = 'PhotoGalleryStrip';

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  thumbWrap: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
});
