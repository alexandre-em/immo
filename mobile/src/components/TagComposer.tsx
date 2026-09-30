import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { TagSentiment } from '../types/property';

interface TagComposerProps {
  onSubmit: (label: string, sentiment: TagSentiment) => void;
}

export function TagComposer({ onSubmit }: TagComposerProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [label, setLabel] = useState('');
  const [sentiment, setSentiment] = useState<TagSentiment>('positive');
  const positive = sentiment === 'positive';

  const handleSubmit = () => {
    if (!label.trim()) return;
    onSubmit(label.trim(), sentiment);
    setLabel('');
  };

  return (
    <View style={styles.row}>
      <TextInput
        style={styles.input}
        value={label}
        onChangeText={setLabel}
        placeholder="Ajouter un point"
        placeholderTextColor="#9AA1AC"
        onSubmitEditing={handleSubmit}
      />
      <Pressable
        accessibilityLabel="Changer le type de point"
        onPress={() =>
          setSentiment(s => (s === 'positive' ? 'negative' : 'positive'))
        }
        style={[
          styles.toggle,
          { backgroundColor: positive ? colors.goodSoft : colors.criticalSoft },
        ]}
      >
        <Text
          style={[
            styles.toggleGlyph,
            { color: positive ? colors.good : colors.critical },
          ]}
        >
          {positive ? '+' : '–'}
        </Text>
      </Pressable>
      <Pressable onPress={handleSubmit} style={styles.addButton}>
        <Text style={styles.addLabel}>Ajouter</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
    input: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 9,
      paddingVertical: 9,
      paddingHorizontal: 12,
      fontFamily: fonts.regular,
      fontSize: 13,
      color: colors.ink,
      backgroundColor: colors.surface,
    },
    toggle: {
      width: 36,
      height: 36,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggleGlyph: { fontFamily: fonts.semibold, fontSize: 13 },
    addButton: {
      paddingVertical: 9,
      paddingHorizontal: 14,
      borderRadius: radius.sm,
      backgroundColor: colors.accent,
    },
    addLabel: {
      color: colors.white,
      fontFamily: fonts.semibold,
      fontSize: 12.5,
    },
  });
