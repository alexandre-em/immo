import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { fonts, fontSize, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface SwitchProps {
  /** État actif ou inactif du commutateur */
  value: boolean;
  /** Callback appelé lors du basculement */
  onValueChange?: (nextValue: boolean) => void;
  /** Libellé optionnel affiché à gauche du commutateur (format ligne d'option) */
  label?: string;
  /** Description secondaire optionnelle sous le libellé */
  description?: string;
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
 * Switch V2 — Carnet Immo
 * Commutateur binaire (piste 52×32px, curseur 26×26px) avec support optionnel de ligne libellée.
 */
export function Switch({
  value,
  onValueChange,
  label,
  description,
  disabled = false,
  style,
  labelStyle,
  testID,
  accessibilityLabel,
}: SwitchProps) {
  const colors = useThemeColors();

  const handlePress = useCallback(() => {
    if (disabled) {
      return;
    }
    onValueChange?.(!value);
  }, [disabled, onValueChange, value]);

  const trackDynamicStyle = useMemo<ViewStyle>(
    () => ({
      backgroundColor: value ? colors.persienne : colors.trait,
    }),
    [value, colors.persienne, colors.trait],
  );

  const thumbDynamicStyle = useMemo<ViewStyle>(
    () =>
      value
        ? {
            backgroundColor: colors.onPersienne,
          }
        : {
            backgroundColor: colors.papier,
            shadowColor: colors.shadow,
          },
    [value, colors.onPersienne, colors.papier, colors.shadow],
  );

  const labelDynamicStyle = useMemo<TextStyle>(
    () => ({ color: colors.ardoise }),
    [colors.ardoise],
  );

  const descriptionDynamicStyle = useMemo<TextStyle>(
    () => ({ color: colors.muted }),
    [colors.muted],
  );

  const a11yState = useMemo(
    () => ({ checked: value, disabled }),
    [value, disabled],
  );

  const trackElement = useMemo(
    () => (
      <View
        testID={testID ? `${testID}-track` : 'switch-track'}
        style={[styles.track, trackDynamicStyle]}
      >
        <View
          testID={testID ? `${testID}-thumb` : 'switch-thumb'}
          style={[
            styles.thumb,
            value ? styles.thumbOn : styles.thumbOff,
            thumbDynamicStyle,
          ]}
        />
      </View>
    ),
    [testID, trackDynamicStyle, value, thumbDynamicStyle],
  );

  if (label) {
    return (
      <Pressable
        testID={testID ?? 'switch'}
        accessibilityRole="switch"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={a11yState}
        disabled={disabled}
        onPress={handlePress}
        style={({ pressed }) => [
          styles.row,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
          style,
        ]}
      >
        <View style={styles.labelContainer}>
          <Text style={[styles.label, labelDynamicStyle, labelStyle]}>
            {label}
          </Text>
          {description ? (
            <Text style={[styles.description, descriptionDynamicStyle]}>
              {description}
            </Text>
          ) : null}
        </View>
        {trackElement}
      </Pressable>
    );
  }

  return (
    <Pressable
      testID={testID ?? 'switch'}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={a11yState}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.standalone,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {trackElement}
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
    justifyContent: 'space-between',
    minHeight: 48,
    gap: spacing.md,
  },
  labelContainer: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
  },
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    position: 'relative',
    flexShrink: 0,
  },
  thumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    position: 'absolute',
    top: 3,
  },
  thumbOff: {
    left: 3,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 3,
    elevation: 2,
  },
  thumbOn: {
    left: 23,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.4,
  },
});
