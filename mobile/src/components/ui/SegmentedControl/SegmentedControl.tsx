import React, { useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { ColorTokens, fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, IconName } from '../Icon';

export interface SegmentOption<T extends string = string> {
  value: T;
  label: string;
  icon?: IconName;
  badge?: string | number;
}

export interface SegmentedControlProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentOption<T>[];
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string = string>({
  value,
  onChange,
  options,
  disabled = false,
  style,
}: SegmentedControlProps<T>) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={[styles.container, style]}>
      {options.map(option => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              isSelected && styles.segmentActive,
              disabled && styles.segmentDisabled,
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected, disabled }}
          >
            {option.icon ? (
              <Icon
                name={option.icon}
                size={16}
                color={isSelected ? colors.onPersienne : colors.ardoise}
              />
            ) : null}
            <Text
              style={[
                styles.label,
                isSelected && styles.labelActive,
                disabled && styles.labelDisabled,
              ]}
              numberOfLines={1}
            >
              {option.label}
            </Text>
            {option.badge !== undefined ? (
              <View
                style={[
                  styles.badge,
                  isSelected ? styles.badgeActive : styles.badgeInactive,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    isSelected
                      ? styles.badgeTextActive
                      : styles.badgeTextInactive,
                  ]}
                >
                  {option.badge}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 4,
      gap: 4,
      backgroundColor: colors.papier,
      borderWidth: 1,
      borderColor: colors.trait,
      borderRadius: 14,
    },
    segment: {
      flex: 1,
      minHeight: 40,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: 'transparent',
    },
    segmentActive: {
      backgroundColor: colors.persienne,
    },
    segmentDisabled: {
      opacity: 0.5,
    },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13.5,
      color: colors.ardoise,
      fontWeight: '500',
    },
    labelActive: {
      color: colors.onPersienne,
      fontWeight: '700',
    },
    labelDisabled: {
      color: colors.muted,
    },
    badge: {
      paddingHorizontal: 6,
      height: 18,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeActive: {
      backgroundColor: colors.safran,
    },
    badgeInactive: {
      backgroundColor: colors.crepi,
    },
    badgeText: {
      fontSize: 11,
      fontWeight: '700',
    },
    badgeTextActive: {
      color: colors.onSafran,
    },
    badgeTextInactive: {
      color: colors.ardoise,
    },
  });
