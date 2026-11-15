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
import { fonts, fontSize, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export type RadioLabelPosition = 'left' | 'right';

export interface RadioProps {
  /** État sélectionné */
  selected: boolean;
  /** Callback déclenché au clic */
  onPress?: () => void;
  /** Libellé optionnel */
  label?: string;
  /** Sous-libellé optionnel */
  sublabel?: string;
  /** Position du libellé : à droite du bouton (`right`, par défaut) ou à gauche (`left`, ex: feuille de tri) */
  labelPosition?: RadioLabelPosition;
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
 * Radio V2 — Carnet Immo
 * Bouton radio circulaire 24×24px (bordure 1.5px `muted` au repos, 2px `persienne` + disque interne 12×12px actif).
 */
export function Radio({
  selected,
  onPress,
  label,
  sublabel,
  labelPosition = 'right',
  disabled = false,
  style,
  labelStyle,
  testID,
  accessibilityLabel,
}: RadioProps) {
  const colors = useThemeColors();

  const handlePress = useCallback(() => {
    if (disabled) {
      return;
    }
    onPress?.();
  }, [disabled, onPress]);

  const circleDynamicStyle = useMemo<ViewStyle>(
    () =>
      selected
        ? {
            borderColor: colors.persienne,
            borderWidth: 2,
          }
        : {
            borderColor: colors.muted,
            borderWidth: 1.5,
          },
    [selected, colors.persienne, colors.muted],
  );

  const dotDynamicStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: colors.persienne }),
    [colors.persienne],
  );

  const a11yState = useMemo(
    () => ({ selected, disabled }),
    [selected, disabled],
  );

  const circleElement = useMemo(
    () => (
      <View
        testID={testID ? `${testID}-circle` : 'radio-circle'}
        style={[styles.circle, circleDynamicStyle]}
      >
        {selected ? (
          <View
            testID={testID ? `${testID}-dot` : 'radio-dot'}
            style={[styles.dot, dotDynamicStyle]}
          />
        ) : null}
      </View>
    ),
    [testID, circleDynamicStyle, selected, dotDynamicStyle],
  );

  const isLabelLeft = labelPosition === 'left';

  const labelBlock = useMemo(() => {
    if (!label) {
      return null;
    }
    return (
      <View style={styles.labelContainer}>
        <Text
          style={[
            styles.label,
            { color: colors.ardoise },
            isLabelLeft && selected && styles.labelSelected,
            labelStyle,
          ]}
        >
          {label}
        </Text>
        {sublabel ? (
          <Text style={[styles.sublabel, { color: colors.muted }]}>
            {sublabel}
          </Text>
        ) : null}
      </View>
    );
  }, [
    label,
    colors.ardoise,
    isLabelLeft,
    selected,
    labelStyle,
    sublabel,
    colors.muted,
  ]);

  if (label) {
    return (
      <Pressable
        testID={testID ?? 'radio'}
        accessibilityRole="radio"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={a11yState}
        disabled={disabled}
        onPress={handlePress}
        style={({ pressed }) => [
          styles.row,
          isLabelLeft && styles.rowLabelLeft,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
          style,
        ]}
      >
        {isLabelLeft ? (
          <>
            {labelBlock}
            {circleElement}
          </>
        ) : (
          <>
            {circleElement}
            {labelBlock}
          </>
        )}
      </Pressable>
    );
  }

  return (
    <Pressable
      testID={testID ?? 'radio'}
      accessibilityRole="radio"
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
      {circleElement}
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
  rowLabelLeft: {
    justifyContent: 'space-between',
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: radius.circle,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: radius.circle,
  },
  labelContainer: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  labelSelected: {
    fontWeight: '600',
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
