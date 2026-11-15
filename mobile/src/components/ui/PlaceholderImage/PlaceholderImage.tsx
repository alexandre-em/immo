import React, { useMemo } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, Pattern, Line, Rect, Path, Circle } from 'react-native-svg';
import { useThemeColors } from '../../../theme/useThemeColors';

export type PlaceholderImageSize = 'sm' | 'md' | 'lg' | 'banner';

export interface PlaceholderImageProps {
  size?: PlaceholderImageSize;
  width?: number;
  height?: number;
  borderRadius?: number;
  iconSize?: number;
  style?: ViewStyle;
  testID?: string;
}

const DEFAULT_ICON_SIZE: Record<PlaceholderImageSize, number> = {
  sm: 20,
  md: 28,
  lg: 40,
  banner: 36,
};

export function PlaceholderImage({
  size = 'md',
  width,
  height,
  borderRadius = 14,
  iconSize,
  style,
  testID,
}: PlaceholderImageProps) {
  const colors = useThemeColors();
  const effectiveIconSize = iconSize ?? DEFAULT_ICON_SIZE[size];

  const dynamicStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: colors.ph1, borderRadius }),
    [colors.ph1, borderRadius],
  );

  const customDimensions = useMemo<ViewStyle | undefined>(
    () =>
      width !== undefined && height !== undefined
        ? { width, height }
        : undefined,
    [width, height],
  );

  return (
    <View
      style={[
        styles.container,
        styles[size],
        dynamicStyle,
        customDimensions,
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="Emplacement photo en attente"
      testID={testID}
    >
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id="hatchPattern"
            width="8"
            height="8"
            patternTransform="rotate(45)"
            patternUnits="userSpaceOnUse"
          >
            <Line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke={colors.hatch}
              strokeWidth="1.2"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#hatchPattern)" />
      </Svg>

      <Svg
        width={effectiveIconSize}
        height={effectiveIconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke={colors.muted}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={styles.icon}
      >
        <Path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
        <Circle cx="12" cy="13" r="4" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sm: {
    width: 64,
    height: 64,
  },
  md: {
    width: 96,
    height: 96,
  },
  lg: {
    width: 140,
    height: 140,
  },
  banner: {
    width: '100%',
    height: 180,
  },
  icon: {
    zIndex: 1,
  },
});
