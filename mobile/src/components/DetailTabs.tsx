import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

export type DetailTab = 'summary' | 'documents';

interface DetailTabsProps {
  active: DetailTab;
  onChange: (tab: DetailTab) => void;
}

export function DetailTabs({ active, onChange }: DetailTabsProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.tabs}>
      <Pressable onPress={() => onChange('summary')}>
        <Text
          style={[styles.label, active === 'summary' && styles.labelActive]}
        >
          Résumé
        </Text>
      </Pressable>
      <Pressable onPress={() => onChange('documents')}>
        <Text
          style={[styles.label, active === 'documents' && styles.labelActive]}
        >
          Documents
        </Text>
      </Pressable>
      <Pressable
        onPress={() =>
          Alert.alert(
            'Bientôt disponible',
            "L'analyse IA et l'aide à la négociation arrivent en v2.",
          )
        }
        style={styles.disabledRow}
      >
        <Text style={styles.labelDisabled}>Négociation</Text>
        <View style={styles.v2Badge}>
          <Text style={styles.v2BadgeLabel}>v2</Text>
        </View>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      gap: spacing.xl - 2,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
      marginTop: spacing.lg,
    },
    label: {
      fontSize: 13,
      color: colors.inkMuted,
      paddingBottom: 11,
      fontFamily: fonts.medium,
    },
    labelActive: {
      color: colors.accentStrong,
      fontFamily: fonts.semibold,
      borderBottomWidth: 2,
      borderBottomColor: colors.accent,
    },
    disabledRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginLeft: 'auto',
      paddingBottom: 11,
    },
    labelDisabled: {
      fontSize: 13,
      color: colors.inkMuted,
      fontFamily: fonts.medium,
    },
    v2Badge: {
      backgroundColor: colors.surface2,
      paddingVertical: 2,
      paddingHorizontal: 6,
      borderRadius: 6,
    },
    v2BadgeLabel: {
      fontSize: 9.5,
      fontFamily: fonts.semibold,
      color: colors.inkMuted,
    },
  });
