import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle } from 'react-native';
import Svg, { Rect, Polygon } from 'react-native-svg';
import { fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { PropertyStatus } from '../../../types/property';

export type DoorAngle = 0 | 30 | 60 | 90;
export type DoorStatusType = PropertyStatus | 'offered' | DoorAngle;

export interface DoorConfig {
  angle: DoorAngle;
  label: string;
  polygonPoints: string;
  getColor: (colors: ReturnType<typeof useThemeColors>) => string;
}

export const DOOR_CONFIGS: Record<DoorAngle, DoorConfig> = {
  0: {
    angle: 0,
    label: 'À visiter',
    polygonPoints: '4,5 20.0,5.0 20.0,20.0 4,20',
    getColor: colors => colors.ocre,
  },
  30: {
    angle: 30,
    label: 'Visité',
    polygonPoints: '4,5 17.9,6.6 17.9,18.4 4,20',
    getColor: colors => colors.persienne,
  },
  60: {
    angle: 60,
    label: 'En négociation',
    polygonPoints: '4,5 12.0,7.8 12.0,17.2 4,20',
    getColor: colors => colors.bleu,
  },
  90: {
    angle: 90,
    label: 'Offre faite',
    polygonPoints: '4,5 6.6,8.2 6.6,16.8 4,20',
    getColor: colors => colors.safranDeep,
  },
};

export function resolveDoorAngle(status: DoorStatusType): DoorAngle {
  if (typeof status === 'number') {
    if (status === 0 || status === 30 || status === 60 || status === 90) {
      return status;
    }
    return 0;
  }
  switch (status) {
    case 'to_visit':
      return 0;
    case 'visited':
      return 30;
    case 'negotiating':
      return 60;
    case 'offered':
      return 90;
    case 'abandoned':
      return 0;
    default:
      return 0;
  }
}

export interface DoorIconProps {
  status?: DoorStatusType;
  angle?: DoorAngle;
  width?: number;
  height?: number;
  color?: string;
  testID?: string;
}

export function DoorIcon({
  status,
  angle,
  width = 48,
  height = 36,
  color,
  testID,
}: DoorIconProps) {
  const colors = useThemeColors();
  const effectiveAngle =
    angle !== undefined ? angle : resolveDoorAngle(status ?? 0);
  const config = DOOR_CONFIGS[effectiveAngle];
  const doorColor = color ?? config.getColor(colors);

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 4 24 18"
      fill="none"
      accessibilityRole="image"
      accessibilityLabel={`Porte ${effectiveAngle}° - ${config.label}`}
      testID={testID}
      style={styles.svg}
    >
      <Rect
        x={4}
        y={5}
        width={16}
        height={15}
        rx={1.5}
        stroke={doorColor}
        strokeWidth={1.5}
        opacity={0.45}
      />
      <Polygon
        points={config.polygonPoints}
        fill={doorColor}
        opacity={0.9}
        stroke={doorColor}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export type DoorStatusSize = 'sm' | 'md' | 'lg';

export interface DoorStatusProps {
  status: DoorStatusType;
  showLabel?: boolean;
  label?: string;
  size?: DoorStatusSize;
  color?: string;
  style?: ViewStyle;
  labelStyle?: TextStyle;
  testID?: string;
}

const DOOR_DIMENSIONS: Record<
  DoorStatusSize,
  { width: number; height: number }
> = {
  sm: { width: 32, height: 24 },
  md: { width: 48, height: 36 },
  lg: { width: 64, height: 48 },
};

export function DoorStatus({
  status,
  showLabel = true,
  label,
  size = 'md',
  color,
  style,
  labelStyle,
  testID,
}: DoorStatusProps) {
  const colors = useThemeColors();
  const angle = resolveDoorAngle(status);
  const config = DOOR_CONFIGS[angle];
  const effectiveColor = color ?? config.getColor(colors);
  const displayLabel =
    label ?? (status === 'abandoned' ? 'Abandonné' : config.label);
  const { width, height } = DOOR_DIMENSIONS[size];

  const labelColorStyle = useMemo<TextStyle>(
    () => ({ color: effectiveColor }),
    [effectiveColor],
  );

  return (
    <View
      style={[styles.container, styles[size], style]}
      accessibilityRole="text"
      accessibilityLabel={`Statut : ${displayLabel}`}
      testID={testID}
    >
      <DoorIcon
        angle={angle}
        width={width}
        height={height}
        color={effectiveColor}
      />
      {showLabel && (
        <Text
          style={[
            styles.label,
            styles[`label_${size}`],
            labelColorStyle,
            labelStyle,
          ]}
        >
          {displayLabel}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sm: {
    gap: 6,
  },
  md: {
    gap: 10,
  },
  lg: {
    gap: 12,
  },
  svg: {
    flexShrink: 0,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
  },
  label_sm: {
    fontSize: 12,
  },
  label_md: {
    fontSize: 14,
  },
  label_lg: {
    fontSize: 16,
  },
});
