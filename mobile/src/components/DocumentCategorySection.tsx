import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { DocumentCategory, DocumentItem } from '../types/property';
import { DocumentRow } from './DocumentRow';

// Display labels stay French — the app's audience is French speakers.
const CATEGORY_LABEL: Record<DocumentCategory, string> = {
  condo: 'Copropriété',
  tax: 'Fiscal',
  energy: 'Énergie',
};

interface DocumentCategorySectionProps {
  category: DocumentCategory;
  documents: DocumentItem[];
  onImport: (documentId: string) => void;
}

export function DocumentCategorySection({
  category,
  documents,
  onImport,
}: DocumentCategorySectionProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const received = documents.filter(d => d.status === 'received').length;

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{CATEGORY_LABEL[category]}</Text>
        <Text style={styles.count}>
          {received} / {documents.length}
        </Text>
      </View>
      <View style={styles.list}>
        {documents.map((doc, i) => (
          <DocumentRow
            key={doc.id}
            document={doc}
            bordered={i < documents.length - 1}
            onImport={() => onImport(doc.id)}
          />
        ))}
      </View>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 8,
    },
    label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.inkMuted },
    count: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted },
    list: {
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
  });
