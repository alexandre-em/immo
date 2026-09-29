import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';
import { Tag } from '../types/property';

interface TagListProps {
  tags: Tag[];
  onRemove: (tagId: string) => void;
}

export function TagList({ tags, onRemove }: TagListProps) {
  return (
    <View style={styles.wrap}>
      {tags.map(tag => {
        const positive = tag.sentiment === 'positive';
        return (
          <Pressable
            key={tag.id}
            onPress={() => onRemove(tag.id)}
            style={[
              styles.tag,
              {
                backgroundColor: positive
                  ? colors.goodSoft
                  : colors.criticalSoft,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: positive ? colors.good : colors.critical },
              ]}
            >
              {positive ? '+ ' : '– '}
              {tag.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});
