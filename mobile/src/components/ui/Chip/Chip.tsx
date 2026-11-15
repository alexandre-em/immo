import React, { useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { ColorTokens, fonts, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, IconName } from '../Icon';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  count?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  count,
  disabled = false,
  style,
}: ChipProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.chipSelected,
        disabled && styles.chipDisabled,
        style,
      ]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled }}
    >
      {icon ? (
        <Icon
          name={icon}
          size={16}
          color={selected ? colors.onPersienne : colors.ardoise}
        />
      ) : null}
      <Text
        style={[
          styles.label,
          selected && styles.labelSelected,
          disabled && styles.labelDisabled,
        ]}
      >
        {label}
      </Text>
      {count !== undefined ? (
        <View
          style={[
            styles.countBadge,
            selected ? styles.countBadgeSelected : styles.countBadgeDefault,
          ]}
        >
          <Text
            style={[
              styles.countText,
              selected ? styles.countTextSelected : styles.countTextDefault,
            ]}
          >
            {count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 38,
      paddingHorizontal: 14,
      gap: 6,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.trait,
      backgroundColor: colors.papier,
    },
    chipSelected: {
      backgroundColor: colors.persienne,
      borderColor: colors.persienne,
    },
    chipDisabled: {
      opacity: 0.5,
    },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13.5,
      color: colors.ardoise,
      fontWeight: '500',
    },
    labelSelected: {
      color: colors.onPersienne,
      fontWeight: '700',
    },
    labelDisabled: {
      color: colors.muted,
    },
    countBadge: {
      minWidth: 18,
      height: 18,
      paddingHorizontal: 4,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countBadgeDefault: {
      backgroundColor: colors.crepi,
    },
    countBadgeSelected: {
      backgroundColor: colors.safran,
    },
    countText: {
      fontSize: 11,
      fontWeight: '700',
    },
    countTextDefault: {
      color: colors.ardoise,
    },
    countTextSelected: {
      color: colors.onSafran,
    },
  });
