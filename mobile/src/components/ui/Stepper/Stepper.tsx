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

import { fonts, fontSize, radius, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon } from '../Icon';

export interface StepperProps {
  /** Valeur numérique actuelle */
  value: number;
  /** Callback appelé lors de l'incrémentation ou décrémentation */
  onChange: (nextValue: number) => void;
  /** Valeur minimale autorisée (défaut: 1) */
  min?: number;
  /** Valeur maximale autorisée (défaut: 20) */
  max?: number;
  /** Pas d'incrémentation (défaut: 1) */
  step?: number;
  /** Libellé affiché au-dessus du compteur (ex: "Nombre de pièces") */
  label?: string;
  /** État désactivé global */
  disabled?: boolean;
  /** Libellé d'accessibilité du bouton moins (défaut: "Moins") */
  decrementAccessibilityLabel?: string;
  /** Libellé d'accessibilité du bouton plus (défaut: "Plus") */
  incrementAccessibilityLabel?: string;
  /** Style additionnel sur le conteneur externe */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Composant Stepper V2 (Comp03Champs.dc.html)
 * Sélecteur numérique (- / N / +) avec zones tactiles 44×44pt.
 */
export const Stepper = memo<StepperProps>(
  ({
    value,
    onChange,
    min = 1,
    max = 20,
    step = 1,
    label,
    disabled = false,
    decrementAccessibilityLabel = 'Moins',
    incrementAccessibilityLabel = 'Plus',
    style,
    testID,
  }) => {
    const colors = useThemeColors();

    const canDecrement = !disabled && value - step >= min;
    const canIncrement = !disabled && value + step <= max;

    const handleDecrement = useCallback(() => {
      if (canDecrement) {
        onChange(Math.max(min, value - step));
      }
    }, [canDecrement, min, onChange, step, value]);

    const handleIncrement = useCallback(() => {
      if (canIncrement) {
        onChange(Math.min(max, value + step));
      }
    }, [canIncrement, max, onChange, step, value]);

    const labelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.label, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const stepperBoxStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.stepperBox,
        {
          backgroundColor: colors.papier,
          borderColor: colors.trait,
        },
        disabled && styles.disabled,
      ],
      [colors.papier, colors.trait, disabled],
    );

    const stepButtonBaseStyle = useMemo<ViewStyle>(
      () => ({
        backgroundColor: colors.crepi,
      }),
      [colors.crepi],
    );

    const decrementButtonStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.stepButton,
        stepButtonBaseStyle,
        pressed && canDecrement && styles.pressed,
        !canDecrement && styles.buttonDisabled,
      ],
      [canDecrement, stepButtonBaseStyle],
    );

    const incrementButtonStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.stepButton,
        stepButtonBaseStyle,
        pressed && canIncrement && styles.pressed,
        !canIncrement && styles.buttonDisabled,
      ],
      [canIncrement, stepButtonBaseStyle],
    );

    const valueTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.valueText, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const decrementA11yState = useMemo(
      () => ({ disabled: !canDecrement }),
      [canDecrement],
    );

    const incrementA11yState = useMemo(
      () => ({ disabled: !canIncrement }),
      [canIncrement],
    );

    return (
      <View style={style} testID={testID}>
        {label ? <Text style={labelStyle}>{label}</Text> : null}
        <View style={stepperBoxStyle}>
          <Pressable
            testID={testID ? `${testID}-decrement` : 'stepper-decrement'}
            onPress={handleDecrement}
            disabled={!canDecrement}
            accessibilityRole="button"
            accessibilityLabel={decrementAccessibilityLabel}
            accessibilityState={decrementA11yState}
            style={decrementButtonStyle}
          >
            <Icon name="remove" size={20} color={colors.ardoise} />
          </Pressable>

          <Text
            testID={testID ? `${testID}-value` : 'stepper-value'}
            accessibilityRole="text"
            style={valueTextStyle}
          >
            {value}
          </Text>

          <Pressable
            testID={testID ? `${testID}-increment` : 'stepper-increment'}
            onPress={handleIncrement}
            disabled={!canIncrement}
            accessibilityRole="button"
            accessibilityLabel={incrementAccessibilityLabel}
            accessibilityState={incrementA11yState}
            style={incrementButtonStyle}
          >
            <Icon name="add" size={20} color={colors.ardoise} />
          </Pressable>
        </View>
      </View>
    );
  },
);

Stepper.displayName = 'Stepper';

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.label,
    fontWeight: '600',
    letterSpacing: 0.1,
    marginBottom: spacing.sm,
  },
  stepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    padding: 4,
    borderWidth: 1,
    borderRadius: radius.list,
  },
  stepButton: {
    width: spacing.touchMin,
    height: spacing.touchMin,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    minWidth: spacing.touchMin,
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  disabled: {
    opacity: 0.6,
  },
});
