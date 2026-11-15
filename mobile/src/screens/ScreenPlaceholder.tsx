import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fonts, fontSize, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

export interface ScreenPlaceholderProps {
  title: string;
  subtitle?: string;
  testID?: string;
}

export const ScreenPlaceholder = memo<ScreenPlaceholderProps>(
  ({ title, subtitle, testID }) => {
    const colors = useThemeColors();

    const containerStyle = useMemo<ViewStyle>(
      () => ({ backgroundColor: colors.crepi }),
      [colors.crepi],
    );

    const titleStyle = useMemo(
      () => [styles.title, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const subtitleStyle = useMemo(
      () => [styles.subtitle, { color: colors.muted }],
      [colors.muted],
    );

    return (
      <SafeAreaView testID={testID} style={[styles.safeArea, containerStyle]}>
        <View style={styles.content}>
          <Text style={titleStyle}>{title}</Text>
          {subtitle ? <Text style={subtitleStyle}>{subtitle}</Text> : null}
        </View>
      </SafeAreaView>
    );
  },
);

ScreenPlaceholder.displayName = 'ScreenPlaceholder';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitle,
    fontWeight: '700',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    marginTop: spacing.xs,
  },
});
