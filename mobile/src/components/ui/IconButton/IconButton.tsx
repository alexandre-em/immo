import React, { memo, useCallback, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radius, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, type IconName } from '../Icon';

export type IconButtonVariant = 'default' | 'round' | 'ghost';

export interface IconButtonProps {
  /** Nom de l'icône V2 à afficher */
  icon: IconName;
  /** Variante visuelle : 'default' (carré bordé 44x44), 'round' (rond sur photo avec ombre), 'ghost' (sans fond ni bordure, ex: en-tête) */
  variant?: IconButtonVariant;
  /** Taille de l'icône en px (défaut: 22 pour default/round, 24 pour ghost) */
  iconSize?: number;
  /** Couleur personnalisée de l'icône (défaut: ardoise du thème) */
  iconColor?: string;
  /** Libellé d'accessibilité obligatoire pour un bouton icône sans texte */
  accessibilityLabel: string;
  /** Action au clic */
  onPress?: () => void;
  /** État désactivé */
  disabled?: boolean;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Bouton Icône V2 (Comp02Boutons.dc.html / Comp07Navigation.dc.html)
 * Zone de toucher minimale 44×44pt.
 */
export const IconButton = memo<IconButtonProps>(
  ({
    icon,
    variant = 'default',
    iconSize,
    iconColor,
    accessibilityLabel,
    onPress,
    disabled = false,
    style,
    testID = 'icon-button',
  }) => {
    const colors = useThemeColors();
    const resolvedIconSize = iconSize ?? (variant === 'ghost' ? 24 : 22);
    const resolvedIconColor = iconColor ?? colors.ardoise;

    const variantStyle = useMemo<ViewStyle>(() => {
      switch (variant) {
        case 'round':
          return {
            backgroundColor: colors.papier,
            borderRadius: radius.circle,
            borderWidth: 0,
            shadowColor: colors.ardoise,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.18,
            shadowRadius: 8,
            elevation: 3,
          };
        case 'ghost':
          return {
            backgroundColor: 'transparent',
            borderRadius: 14,
            borderWidth: 0,
          };
        case 'default':
        default:
          return {
            backgroundColor: colors.papier,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.trait,
          };
      }
    }, [colors.ardoise, colors.papier, colors.trait, variant]);

    const pressableStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.base,
        variantStyle,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ],
      [disabled, style, variantStyle],
    );

    const accessibilityState = useMemo(() => ({ disabled }), [disabled]);

    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={accessibilityState}
        style={pressableStyle}
      >
        <Icon name={icon} size={resolvedIconSize} color={resolvedIconColor} />
      </Pressable>
    );
  },
);

IconButton.displayName = 'IconButton';

const styles = StyleSheet.create({
  base: {
    width: spacing.touchMin,
    height: spacing.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  disabled: {
    opacity: 0.4,
  },
});
