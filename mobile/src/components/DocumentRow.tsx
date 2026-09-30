import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { DocumentItem } from '../types/property';

interface DocumentRowProps {
  document: DocumentItem;
  bordered?: boolean;
  onImport: () => void;
}

export function DocumentRow({
  document,
  bordered,
  onImport,
}: DocumentRowProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const received = document.status === 'received';
  const requested = document.status === 'requested';

  return (
    <View style={[styles.row, bordered && styles.rowBorder]}>
      <View
        style={[
          styles.statusBox,
          received && styles.statusBoxDone,
          requested && styles.statusBoxPending,
        ]}
      >
        {received && <Text style={styles.check}>✓</Text>}
      </View>
      <Text
        style={[styles.label, !received && styles.labelMuted]}
        numberOfLines={1}
      >
        {document.label}
      </Text>
      {received ? (
        <Text style={styles.statusText}>reçu</Text>
      ) : (
        <Pressable onPress={onImport} style={styles.importButton}>
          <Text style={styles.importLabel}>Importer</Text>
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
    rowBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    statusBox: {
      width: 18,
      height: 18,
      borderRadius: 5,
      borderWidth: 1.5,
      borderColor: colors.line,
      alignItems: 'center',
      justifyContent: 'center',
    },
    statusBoxDone: { backgroundColor: colors.good, borderColor: colors.good },
    statusBoxPending: {
      backgroundColor: colors.warnSoft,
      borderColor: colors.warn,
    },
    check: { color: colors.white, fontSize: 11, fontFamily: fonts.semibold },
    label: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 13,
      color: colors.ink,
    },
    labelMuted: { color: colors.inkMuted },
    statusText: {
      fontFamily: fonts.regular,
      fontSize: 11,
      color: colors.inkMuted,
    },
    importButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: 4,
      paddingHorizontal: 9,
      borderRadius: 8,
      backgroundColor: colors.accentDeepSoft,
    },
    importLabel: {
      color: colors.accentDeep,
      fontFamily: fonts.semibold,
      fontSize: 10.5,
      lineHeight: 14,
      includeFontPadding: false,
      textAlign: 'center',
      textAlignVertical: 'center',
    },
  });
