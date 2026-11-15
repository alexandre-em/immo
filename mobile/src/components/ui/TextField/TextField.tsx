import React, { useCallback, useMemo, useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { fontSize, radius, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon } from '../Icon';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  optional?: boolean;
  help?: string;
  error?: string;
  unit?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  multiline?: boolean;
  disabled?: boolean;
}

/**
 * Carnet Immo - Composant TextField V2
 * Hauteur standard 52px, bordure 1px muted, fond papier.
 * Libellé 12px au-dessus, unité à droite, messages d'aide et d'erreur avec icône.
 */
export function TextField({
  label,
  optional = false,
  help,
  error,
  unit,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  multiline = false,
  disabled = false,
  onFocus,
  onBlur,
  editable,
  ...inputProps
}: TextFieldProps) {
  const colors = useThemeColors();
  const [isFocused, setIsFocused] = useState(false);
  const isActuallyDisabled = disabled || editable === false;

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    e => {
      setIsFocused(true);
      onFocus?.(e);
    },
    [onFocus],
  );

  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    e => {
      setIsFocused(false);
      onBlur?.(e);
    },
    [onBlur],
  );

  const containerColorStyle = useMemo<ViewStyle>(() => {
    let borderColor = colors.muted;
    let backgroundColor = colors.papier;

    if (isActuallyDisabled) {
      borderColor = colors.trait;
      backgroundColor = colors.crepi;
    } else if (error) {
      borderColor = colors.brique;
    } else if (isFocused) {
      borderColor = colors.persienne;
    }

    return { backgroundColor, borderColor };
  }, [
    colors.muted,
    colors.papier,
    colors.trait,
    colors.crepi,
    colors.brique,
    colors.persienne,
    isActuallyDisabled,
    error,
    isFocused,
  ]);

  const inputColorStyle = useMemo<TextStyle>(
    () => ({
      color: isActuallyDisabled ? colors.muted : colors.ardoise,
    }),
    [isActuallyDisabled, colors.muted, colors.ardoise],
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: colors.ardoise }]}>{label}</Text>
          {optional && (
            <Text style={[styles.optional, { color: colors.muted }]}>
              {' '}
              (facultatif)
            </Text>
          )}
        </View>
      )}

      <View
        style={[
          styles.inputContainer,
          multiline ? styles.multilineContainer : styles.singleLineContainer,
          containerColorStyle,
          isFocused && !error && !isActuallyDisabled && styles.borderThick,
          error && styles.borderThick,
          isActuallyDisabled && styles.disabledContainer,
        ]}
      >
        {leftIcon && <View style={styles.leftIconContainer}>{leftIcon}</View>}

        <TextInput
          editable={!isActuallyDisabled}
          multiline={multiline}
          placeholderTextColor={colors.muted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            inputColorStyle,
            inputStyle,
          ]}
          {...inputProps}
        />

        {unit && (
          <Text style={[styles.unit, { color: colors.muted }]}>{unit}</Text>
        )}
        {rightIcon && (
          <View style={styles.rightIconContainer}>{rightIcon}</View>
        )}
      </View>

      {error ? (
        <View style={styles.messageRow}>
          <Icon name="info" size={14} color={colors.brique} />
          <Text style={[styles.errorText, { color: colors.brique }]}>
            {error}
          </Text>
        </View>
      ) : help ? (
        <Text style={[styles.helpText, { color: colors.muted }]}>{help}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  label: {
    fontSize: fontSize.label,
    fontWeight: '600',
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
  },
  optional: {
    fontSize: fontSize.label,
    fontWeight: '400',
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
  },
  inputContainer: {
    width: '100%',
    borderRadius: radius.field,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  singleLineContainer: {
    height: 52,
  },
  multilineContainer: {
    minHeight: 96,
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: fontSize.body,
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
    padding: 0,
    margin: 0,
  },
  multilineInput: {
    height: '100%',
    textAlignVertical: 'top',
  },
  leftIconContainer: {
    marginRight: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightIconContainer: {
    marginLeft: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unit: {
    marginLeft: spacing.sm,
    fontSize: fontSize.body,
    fontWeight: '600',
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
  },
  disabledContainer: {
    opacity: 0.8,
  },
  borderThick: {
    borderWidth: 1.5,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xs + 2,
  },
  errorText: {
    fontSize: fontSize.caption,
    fontWeight: '600',
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
  },
  helpText: {
    fontSize: fontSize.caption,
    marginTop: spacing.xs + 2,
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
  },
});
