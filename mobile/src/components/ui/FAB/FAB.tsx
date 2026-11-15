import React, { memo, useCallback, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, type IconName } from '../Icon';

export interface FABProps {
  /** Icône affichée dans le bouton flottant (défaut: 'add') */
  icon?: IconName;
  /** Taille de l'icône en px (défaut: 26) */
  iconSize?: number;
  /** Libellé d'accessibilité (défaut: 'Ajouter un bien') */
  accessibilityLabel?: string;
  /** Action au clic */
  onPress?: () => void;
  /** État désactivé */
  disabled?: boolean;
  /** Style additionnel */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Bouton d'action flottant (FAB) V2 (Comp02Boutons.dc.html)
 * Dimensions 58×58pt, couleur safran, signature "Arc de porte" (18 / 32 / 18 / 18).
 */
export const FAB = memo<FABProps>(
  ({
    icon = 'add',
    iconSize = 26,
    accessibilityLabel = 'Ajouter un bien',
    onPress,
    disabled = false,
    style,
    testID = 'fab',
  }) => {
    const colors = useThemeColors();

    const dynamicStyle = useMemo<ViewStyle>(
      () => ({
        backgroundColor: colors.safran,
        shadowColor: colors.ardoise,
      }),
      [colors.ardoise, colors.safran],
    );

    const pressableStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.base,
        dynamicStyle,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ],
      [disabled, dynamicStyle, style],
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
        <Icon name={icon} size={iconSize} color={colors.onSafran} />
      </Pressable>
    );
  },
);

FAB.displayName = 'FAB';

const styles = StyleSheet.create({
  base: {
    width: 58,
    height: 58,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 32,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 6,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: 0.4,
  },
});
