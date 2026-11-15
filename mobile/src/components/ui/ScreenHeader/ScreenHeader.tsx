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

import { fonts, fontSize, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon } from '../Icon';

export interface ScreenHeaderProps {
  /** Titre principal de l'écran (ex: "Analyse IA") */
  title: string;
  /** Sous-titre optionnel (ex: "12 rue des Lilas, Lyon 6e") */
  subtitle?: string;
  /** Callback appelé au clic sur le bouton retour (masque le bouton si omis) */
  onBack?: () => void;
  /** Libellé d'accessibilité du bouton retour (défaut: "Retour") */
  backAccessibilityLabel?: string;
  /** Élément affiché à droite de l'en-tête (ex: CreditsButton) */
  rightAction?: React.ReactNode;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — En-tête d'écran secondaire V2 (Comp07Navigation.dc.html)
 * Bouton retour à gauche (44×44pt), bloc titre + sous-titre, action à droite.
 */
export const ScreenHeader = memo<ScreenHeaderProps>(
  ({
    title,
    subtitle,
    onBack,
    backAccessibilityLabel = 'Retour',
    rightAction,
    style,
    testID = 'screen-header',
  }) => {
    const colors = useThemeColors();

    const backButtonStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.backButton,
        pressed && styles.pressed,
      ],
      [],
    );

    const titleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.title, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const subtitleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.subtitle, { color: colors.muted }],
      [colors.muted],
    );

    return (
      <View testID={testID} style={[styles.topbar, style]}>
        {onBack ? (
          <Pressable
            testID={`${testID}-back`}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={backAccessibilityLabel}
            style={backButtonStyle}
          >
            <Icon name="back" size={26} color={colors.ardoise} />
          </Pressable>
        ) : null}

        <View style={styles.titleBlock}>
          <Text
            testID={`${testID}-title`}
            accessibilityRole="header"
            style={titleStyle}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              testID={`${testID}-subtitle`}
              style={subtitleStyle}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightAction ? (
          <View testID={`${testID}-right`} style={styles.rightSlot}>
            {rightAction}
          </View>
        ) : null}
      </View>
    );
  },
);

ScreenHeader.displayName = 'ScreenHeader';

const styles = StyleSheet.create({
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: spacing.touchMin,
    height: spacing.touchMin,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitleSm,
    fontWeight: '700',
    letterSpacing: -0.1,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    marginTop: 2,
  },
  rightSlot: {
    marginLeft: 'auto',
  },
  pressed: {
    opacity: 0.75,
  },
});
