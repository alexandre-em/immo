import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { DocumentItem } from '../types/property';

export function ChecklistPreview({ documents }: { documents: DocumentItem[] }) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.list}>
      {documents.map(doc => (
        <View key={doc.id} style={styles.row}>
          <View style={styles.box} />
          <Text style={styles.label}>{doc.label}</Text>
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    list: {
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    box: {
      width: 18,
      height: 18,
      borderRadius: 5,
      borderWidth: 1.5,
      borderColor: colors.line,
    },
    label: { fontFamily: fonts.regular, fontSize: 13, color: colors.ink },
  });
