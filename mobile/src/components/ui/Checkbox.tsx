import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

export type CheckboxStatus = 'unchecked' | 'checked' | 'pending';

export interface CheckboxProps {
  /** État coché booléen (ignoré si `status` est défini) */
  checked?: boolean;
  /** Statut explicite : décoché, coché (persienne) ou en attente (safran + horloge) */
  status?: CheckboxStatus;
  /** Callback appelé lors du clic avec la prochaine valeur booléenne */
  onPress?: (nextChecked: boolean) => void;
  /** Libellé principal affiché à droite de la case */
  label?: string;
  /** Sous-libellé secondaire (ex: statut de document dans le dossier) */
  sublabel?: string;
  /** Désactive l'interaction */
  disabled?: boolean;
  /** Style additionnel du conteneur */
  style?: StyleProp<ViewStyle>;
  /** Style additionnel du libellé */
  labelStyle?: StyleProp<TextStyle>;
  /** Identifiant de test */
  testID?: string;
  /** Libellé d'accessibilité */
  accessibilityLabel?: string;
}

/**
 * Checkbox V2 — Carnet Immo
 * Case à cocher 24×24px (rayon 7px) supportant 3 états :
 * - `unchecked` : bordure 1.5px `muted`, fond transparent
 * - `checked` : fond `persienne`, coche `onPersienne`
 * - `pending` : fond `safran`, icône horloge `onSafran` (utilisé pour les pièces en attente)
 */
export function Checkbox({
  checked = false,
  status,
  onPress,
  label,
  sublabel,
  disabled = false,
  style,
  labelStyle,
  testID,
  accessibilityLabel,
}: CheckboxProps) {
  const colors = useThemeColors();
  const resolvedStatus: CheckboxStatus =
    status ?? (checked ? 'checked' : 'unchecked');

  const handlePress = () => {
    if (disabled) {
      return;
    }
    const nextChecked = resolvedStatus !== 'checked';
    onPress?.(nextChecked);
  };

  const boxDynamicStyle: ViewStyle =
    resolvedStatus === 'checked'
      ? {
          backgroundColor: colors.persienne,
          borderColor: colors.persienne,
        }
      : resolvedStatus === 'pending'
      ? {
          backgroundColor: colors.safran,
          borderColor: colors.safran,
        }
      : {
          backgroundColor: 'transparent',
          borderColor: colors.muted,
        };

  const boxElement = (
    <View
      testID={testID ? `${testID}-box` : 'checkbox-box'}
      style={[styles.box, boxDynamicStyle]}
    >
      {resolvedStatus === 'checked' ? (
        <Svg
          width={16}
          height={16}
          viewBox="0 0 24 24"
          fill="none"
          testID={testID ? `${testID}-check-icon` : 'checkbox-check-icon'}
        >
          <Path
            d="M5 12.5l4.5 4.5L19 7"
            stroke={colors.onPersienne}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
      {resolvedStatus === 'pending' ? (
        <Svg
          width={14}
          height={14}
          viewBox="0 0 24 24"
          fill="none"
          testID={testID ? `${testID}-pending-icon` : 'checkbox-pending-icon'}
        >
          <Circle
            cx="12"
            cy="12"
            r="9"
            stroke={colors.onSafran}
            strokeWidth={2}
          />
          <Path
            d="M12 7v5l3 2"
            stroke={colors.onSafran}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
    </View>
  );

  if (label) {
    return (
      <Pressable
        testID={testID ?? 'checkbox'}
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{
          checked:
            resolvedStatus === 'pending'
              ? 'mixed'
              : resolvedStatus === 'checked',
          disabled,
        }}
        disabled={disabled}
        onPress={handlePress}
        style={({ pressed }) => [
          styles.row,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
          style,
        ]}
      >
        {boxElement}
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.ardoise }, labelStyle]}>
            {label}
          </Text>
          {sublabel ? (
            <Text style={[styles.sublabel, { color: colors.muted }]}>
              {sublabel}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      testID={testID ?? 'checkbox'}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        checked:
          resolvedStatus === 'pending' ? 'mixed' : resolvedStatus === 'checked',
        disabled,
      }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.standalone,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {boxElement}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  standalone: {
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    gap: 14,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  labelContainer: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  sublabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.4,
  },
});
