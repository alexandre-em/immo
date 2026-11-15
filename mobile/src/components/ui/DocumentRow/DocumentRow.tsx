import React, { memo, useCallback, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { fonts, fontSize, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon } from '../Icon';

export type DocumentRowStatus = 'received' | 'pending' | 'missing';

export interface DocumentRowProps {
  /** Nom du document (ex: "PV d'AG 2025", "Diagnostic technique global (DTG)") */
  title: string;
  /** État du document : reçu, en attente du vendeur, ou manquant */
  status: DocumentRowStatus;
  /** Sous-titre affiché lorsque status="pending" (défaut: "En attente du vendeur") */
  pendingSubtitle?: string;
  /** Texte affiché à droite lorsque status="received" (défaut: "reçu") */
  receivedLabel?: string;
  /** Libellé du bouton d'import (défaut: "Importer") */
  importLabel?: string;
  /** Callback appelé au clic sur le bouton "Importer" */
  onImport?: () => void;
  /** Affiche le filet séparateur inférieur (défaut: true) */
  showDivider?: boolean;
  /** Style additionnel sur la ligne */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Ligne de checklist documentaire V2 (Comp08Cartes.dc.html)
 * 3 états : reçu (coche persienne), en attente (horloge safran + sous-titre ocre + Importer),
 * manquant (case vide + titre muted + Importer).
 */
export const DocumentRow = memo<DocumentRowProps>(
  ({
    title,
    status,
    pendingSubtitle = 'En attente du vendeur',
    receivedLabel = 'reçu',
    importLabel = 'Importer',
    onImport,
    showDivider = true,
    style,
    testID = 'document-row',
  }) => {
    const colors = useThemeColors();

    const rowStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.row,
        status !== 'received' && styles.rowWithAction,
        showDivider && {
          borderBottomWidth: 1,
          borderBottomColor: colors.trait,
        },
        style,
      ],
      [colors.trait, showDivider, status, style],
    );

    const indicatorStyle = useMemo<StyleProp<ViewStyle>>(() => {
      if (status === 'received') {
        return [
          styles.indicator,
          {
            backgroundColor: colors.persienne,
            borderColor: colors.persienne,
          },
        ];
      }
      if (status === 'pending') {
        return [
          styles.indicator,
          {
            backgroundColor: colors.safran,
            borderColor: colors.safran,
          },
        ];
      }
      return [
        styles.indicator,
        {
          backgroundColor: 'transparent',
          borderColor: colors.muted,
        },
      ];
    }, [colors.muted, colors.persienne, colors.safran, status]);

    const titleStyle = useMemo<StyleProp<TextStyle>>(
      () => [
        styles.title,
        {
          color: status === 'missing' ? colors.muted : colors.ardoise,
        },
      ],
      [colors.ardoise, colors.muted, status],
    );

    const pendingSubtitleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.pendingSubtitle, { color: colors.ocre }],
      [colors.ocre],
    );

    const receivedLabelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.receivedLabel, { color: colors.muted }],
      [colors.muted],
    );

    const importTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.importText, { color: colors.persienne }],
      [colors.persienne],
    );

    const importButtonStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.importButton,
        pressed && styles.pressed,
      ],
      [],
    );

    const handleImportPress = useCallback(() => {
      onImport?.();
    }, [onImport]);

    return (
      <View testID={testID} style={rowStyle}>
        <View testID={`${testID}-indicator`} style={indicatorStyle}>
          {status === 'received' ? (
            <Icon name="check" size={16} color={colors.onPersienne} />
          ) : null}
          {status === 'pending' ? (
            <Icon name="pending" size={14} color={colors.onSafran} />
          ) : null}
        </View>

        <View style={styles.textColumn}>
          <Text testID={`${testID}-title`} style={titleStyle}>
            {title}
          </Text>
          {status === 'pending' && pendingSubtitle ? (
            <Text testID={`${testID}-subtitle`} style={pendingSubtitleStyle}>
              {pendingSubtitle}
            </Text>
          ) : null}
        </View>

        {status === 'received' ? (
          <Text testID={`${testID}-received`} style={receivedLabelStyle}>
            {receivedLabel}
          </Text>
        ) : (
          <Pressable
            testID={`${testID}-import`}
            onPress={handleImportPress}
            accessibilityRole="button"
            accessibilityLabel={`${importLabel} ${title}`}
            style={importButtonStyle}
          >
            <Icon name="import" size={14} color={colors.persienne} />
            <Text style={importTextStyle}>{importLabel}</Text>
          </Pressable>
        )}
      </View>
    );
  },
);

DocumentRow.displayName = 'DocumentRow';

export interface DocumentListProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const DocumentList = memo<DocumentListProps>(
  ({ children, style, testID = 'document-list' }) => {
    const colors = useThemeColors();

    const listStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.list,
        {
          backgroundColor: colors.papier,
          borderColor: colors.trait,
        },
        style,
      ],
      [colors.papier, colors.trait, style],
    );

    return (
      <View testID={testID} style={listStyle}>
        {children}
      </View>
    );
  },
);

DocumentList.displayName = 'DocumentList';

const styles = StyleSheet.create({
  list: {
    borderWidth: 1,
    borderRadius: radius.list,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 58,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  rowWithAction: {
    paddingRight: 6,
  },
  indicator: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  pendingSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    marginTop: 2,
  },
  receivedLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
  },
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  importText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.75,
  },
});
