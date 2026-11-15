import React, { memo, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { doorArc, fonts, fontSize, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Button, type ButtonVariant } from '../Button';

export interface DialogProps {
  /** Contrôle l'affichage de la boîte de dialogue (défaut: true) */
  visible?: boolean;
  /** Titre principal de la modale (ex: "Supprimer ce bien ?") */
  title: string;
  /** Texte descriptif sous le titre */
  description?: string;
  /** Contenu personnalisé additionnel */
  children?: React.ReactNode;
  /** Libellé du bouton d'annulation (défaut: "Annuler") */
  cancelLabel?: string;
  /** Libellé du bouton de confirmation (ex: "Supprimer") */
  confirmLabel: string;
  /** Variante du bouton de confirmation (défaut: "destructive") */
  confirmVariant?: ButtonVariant;
  /** Callback appelé au clic sur le bouton d'annulation */
  onCancel?: () => void;
  /** Callback appelé au clic sur le bouton de confirmation */
  onConfirm?: () => void;
  /** Style additionnel sur le conteneur scrim */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Boîte de dialogue modale V2 (Comp06Messages.dc.html)
 * Forme signature "Arc de porte" (24 / 36 / 24 / 24) sur fond scrim.
 */
export const Dialog = memo<DialogProps>(
  ({
    visible = true,
    title,
    description,
    children,
    cancelLabel = 'Annuler',
    confirmLabel,
    confirmVariant = 'destructive',
    onCancel,
    onConfirm,
    style,
    testID = 'dialog',
  }) => {
    const colors = useThemeColors();

    const scrimStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.scrim, { backgroundColor: colors.scrim }, style],
      [colors.scrim, style],
    );

    const dialogBoxStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.dialogBox,
        {
          backgroundColor: colors.papier,
          shadowColor: colors.ardoise,
        },
      ],
      [colors.ardoise, colors.papier],
    );

    const titleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.title, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const descriptionStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.description, { color: colors.muted }],
      [colors.muted],
    );

    if (!visible) {
      return null;
    }

    return (
      <View testID={testID} style={scrimStyle}>
        <View
          testID={`${testID}-box`}
          accessibilityRole="alert"
          accessibilityLabel={title}
          style={dialogBoxStyle}
        >
          <Text testID={`${testID}-title`} style={titleStyle}>
            {title}
          </Text>
          {description ? (
            <Text testID={`${testID}-description`} style={descriptionStyle}>
              {description}
            </Text>
          ) : null}
          {children}
          <View style={styles.actionsRow}>
            <View style={styles.actionButtonWrapper}>
              <Button
                title={cancelLabel}
                variant="secondary"
                size="md"
                block
                onPress={onCancel}
              />
            </View>
            <View style={styles.actionButtonWrapper}>
              <Button
                title={confirmLabel}
                variant={confirmVariant}
                size="md"
                block
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      </View>
    );
  },
);

Dialog.displayName = 'Dialog';

const styles = StyleSheet.create({
  scrim: {
    padding: 28,
    borderRadius: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogBox: {
    width: '100%',
    maxWidth: 340,
    padding: 28,
    ...doorArc.dialog,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.22,
    shadowRadius: 40,
    elevation: 8,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitleSm,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 24,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButtonWrapper: {
    flex: 1,
  },
});
