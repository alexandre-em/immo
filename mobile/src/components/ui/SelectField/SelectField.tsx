import React, { memo, useCallback, useMemo, useState } from 'react';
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

import {
  fonts,
  fontSize,
  radius,
  spacing,
  type ColorTokens,
} from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon } from '../Icon';

export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
}

export interface SelectFieldProps<T extends string = string> {
  /** Libellé affiché au-dessus du sélecteur (ex: "Type de bien") */
  label: string;
  /** Mention facultative à côté du libellé (ex: "(facultatif)") */
  optionalLabel?: string;
  /** Liste des options disponibles */
  options: readonly SelectOption<T>[];
  /** Valeur actuellement sélectionnée */
  value?: T;
  /** Callback appelé lors de la sélection d'une option */
  onValueChange?: (value: T) => void;
  /** Texte indicatif lorsqu'aucune valeur n'est sélectionnée */
  placeholder?: string;
  /** Texte d'aide affiché sous le sélecteur */
  helpText?: string;
  /** Message d'erreur affiché sous le sélecteur */
  error?: string;
  /** État désactivé */
  disabled?: boolean;
  /** État d'ouverture initial du menu (non contrôlé) */
  defaultOpen?: boolean;
  /** État d'ouverture contrôlé */
  open?: boolean;
  /** Callback d'ouverture/fermeture du menu */
  onOpenChange?: (nextOpen: boolean) => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

interface SelectOptionRowProps<T extends string> {
  option: SelectOption<T>;
  selected: boolean;
  colors: ColorTokens;
  onSelect: (val: T) => void;
  optionTestID?: string;
}

const SelectOptionRowInner = <T extends string>({
  option,
  selected,
  colors,
  onSelect,
  optionTestID,
}: SelectOptionRowProps<T>) => {
  const handlePress = useCallback(() => {
    onSelect(option.value);
  }, [onSelect, option.value]);

  const optionRowStyle = useCallback(
    ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
      styles.optionRow,
      selected && { backgroundColor: colors.goodBg },
      pressed && styles.pressed,
    ],
    [colors.goodBg, selected],
  );

  const optionTextStyle = useMemo<StyleProp<TextStyle>>(
    () => [
      styles.optionText,
      {
        color: selected ? colors.persienne : colors.ardoise,
        fontFamily: selected ? fonts.bodyBold : fonts.body,
        fontWeight: selected ? '700' : '400',
      },
    ],
    [colors.ardoise, colors.persienne, selected],
  );

  const a11yState = useMemo(() => ({ selected }), [selected]);

  return (
    <Pressable
      testID={optionTestID}
      onPress={handlePress}
      accessibilityRole="menuitem"
      accessibilityState={a11yState}
      style={optionRowStyle}
    >
      <Text style={optionTextStyle}>{option.label}</Text>
      {selected ? (
        <Icon name="check" size={18} color={colors.persienne} />
      ) : null}
    </Pressable>
  );
};

const SelectOptionRow = memo(
  SelectOptionRowInner,
) as typeof SelectOptionRowInner;

/**
 * Carnet Immo — Sélecteur déroulant V2 (Comp03Champs.dc.html)
 * Champ déclencheur + menu d'options avec coche sur l'élément actif.
 */
function SelectFieldComponent<T extends string = string>({
  label,
  optionalLabel,
  options,
  value,
  onValueChange,
  placeholder = 'Sélectionner…',
  helpText,
  error,
  disabled = false,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  style,
  testID,
}: SelectFieldProps<T>) {
  const colors = useThemeColors();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isOpen = controlledOpen ?? internalOpen;
  const hasError = Boolean(error);

  const setOpenState = useCallback(
    (nextOpen: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [controlledOpen, onOpenChange],
  );

  const handleToggle = useCallback(() => {
    if (!disabled) {
      setOpenState(!isOpen);
    }
  }, [disabled, isOpen, setOpenState]);

  const handleSelectOption = useCallback(
    (selectedValue: T) => {
      onValueChange?.(selectedValue);
      setOpenState(false);
    },
    [onValueChange, setOpenState],
  );

  const selectedOption = useMemo(
    () => options.find(opt => opt.value === value),
    [options, value],
  );

  const labelStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.label, { color: colors.ardoise }],
    [colors.ardoise],
  );

  const optionalStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.optionalText, { color: colors.muted }],
    [colors.muted],
  );

  const triggerDynamicStyle = useMemo<ViewStyle>(() => {
    if (disabled) {
      return {
        backgroundColor: colors.crepi,
        borderColor: colors.trait,
      };
    }
    if (hasError) {
      return {
        backgroundColor: colors.papier,
        borderColor: colors.brique,
      };
    }
    if (isOpen) {
      return {
        backgroundColor: colors.papier,
        borderColor: colors.persienne,
      };
    }
    return {
      backgroundColor: colors.papier,
      borderColor: colors.muted,
    };
  }, [
    colors.brique,
    colors.crepi,
    colors.muted,
    colors.papier,
    colors.persienne,
    colors.trait,
    disabled,
    hasError,
    isOpen,
  ]);

  const triggerStyle = useCallback(
    ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
      styles.trigger,
      triggerDynamicStyle,
      disabled && styles.disabled,
      pressed && !disabled && styles.pressed,
    ],
    [disabled, triggerDynamicStyle],
  );

  const valueTextStyle = useMemo<StyleProp<TextStyle>>(
    () => [
      styles.valueText,
      {
        color: disabled || !selectedOption ? colors.muted : colors.ardoise,
      },
    ],
    [colors.ardoise, colors.muted, disabled, selectedOption],
  );

  const menuStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      styles.menu,
      {
        backgroundColor: colors.papier,
        borderColor: colors.trait,
        shadowColor: colors.ardoise,
      },
    ],
    [colors.ardoise, colors.papier, colors.trait],
  );

  const errorTextStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.errorText, { color: colors.brique }],
    [colors.brique],
  );

  const helpTextStyle = useMemo<StyleProp<TextStyle>>(
    () => [styles.helpText, { color: colors.muted }],
    [colors.muted],
  );

  const triggerA11yState = useMemo(
    () => ({ disabled, expanded: isOpen }),
    [disabled, isOpen],
  );

  return (
    <View style={[styles.container, style]} testID={testID}>
      <Text style={labelStyle}>
        {label}
        {optionalLabel ? (
          <Text style={optionalStyle}> {optionalLabel}</Text>
        ) : null}
      </Text>

      <Pressable
        testID={testID ? `${testID}-trigger` : 'select-field-trigger'}
        onPress={handleToggle}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={triggerA11yState}
        style={triggerStyle}
      >
        <Text style={valueTextStyle} numberOfLines={1}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Icon
          name="expand"
          size={18}
          color={disabled ? colors.muted : colors.ardoise}
        />
      </Pressable>

      {isOpen && !disabled ? (
        <View
          testID={testID ? `${testID}-menu` : 'select-field-menu'}
          accessibilityRole="menu"
          style={menuStyle}
        >
          {options.map(option => (
            <SelectOptionRow
              key={option.value}
              optionTestID={
                testID
                  ? `${testID}-option-${option.value}`
                  : `select-field-option-${option.value}`
              }
              option={option}
              selected={option.value === value}
              colors={colors}
              onSelect={handleSelectOption}
            />
          ))}
        </View>
      ) : null}

      {hasError ? (
        <View style={styles.errorRow} accessibilityRole="alert">
          <Icon name="info" size={16} color={colors.brique} />
          <Text style={errorTextStyle}>{error}</Text>
        </View>
      ) : helpText ? (
        <Text style={helpTextStyle}>{helpText}</Text>
      ) : null}
    </View>
  );
}

export const SelectField = memo(
  SelectFieldComponent,
) as typeof SelectFieldComponent;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.label,
    fontWeight: '600',
    letterSpacing: 0.1,
    marginBottom: spacing.sm,
  },
  optionalText: {
    fontFamily: fonts.body,
    fontWeight: '400',
  },
  trigger: {
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.field,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  valueText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  menu: {
    marginTop: spacing.sm,
    padding: 6,
    borderWidth: 1,
    borderRadius: radius.list,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 6,
  },
  optionRow: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionText: {
    fontSize: fontSize.body,
  },
  helpText: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    marginTop: spacing.sm,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  errorText: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.info,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.8,
  },
});
