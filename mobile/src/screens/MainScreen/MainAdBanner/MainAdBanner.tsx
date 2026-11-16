import React, { memo, useMemo } from 'react';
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

import { fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface MainAdBannerProps {
  /** Libellé du tarif affiché (défaut: "4,99 €") */
  priceLabel?: string;
  /** Callback au clic sur la bannière */
  onPress?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Bannière publicitaire avec action "Retirer les pubs" (MainV2.dc.html).
 */
export const MainAdBanner = memo<MainAdBannerProps>(
  ({ priceLabel = '4,99 €', onPress, style, testID = 'main-ad-banner' }) => {
    const colors = useThemeColors();

    const containerDynamicStyle = useMemo<ViewStyle>(
      () => ({ backgroundColor: colors.tag }),
      [colors.tag],
    );

    const adLabelStyle = useMemo<TextStyle[]>(
      () => [styles.adLabel, { color: colors.muted }],
      [colors.muted],
    );

    const dividerStyle = useMemo<ViewStyle[]>(
      () => [styles.divider, { backgroundColor: colors.muted }],
      [colors.muted],
    );

    const ctaStyle = useMemo<TextStyle[]>(
      () => [styles.ctaLabel, { color: colors.persienne }],
      [colors.persienne],
    );

    const ctaText = `Retirer les pubs · ${priceLabel} + 1 analyse IA`;

    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={ctaText}
        onPress={onPress}
        style={({ pressed }: PressableStateCallbackType) => [
          styles.container,
          containerDynamicStyle,
          pressed && styles.pressed,
          style,
        ]}
      >
        <Text style={adLabelStyle}>Publicité</Text>
        <View style={dividerStyle} />
        <Text numberOfLines={1} adjustsFontSizeToFit style={ctaStyle}>
          {ctaText}
        </Text>
      </Pressable>
    );
  },
);

MainAdBanner.displayName = 'MainAdBanner';

const styles = StyleSheet.create({
  container: {
    height: 44,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 12,
  },
  adLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
  },
  divider: {
    width: 1,
    height: 12,
    opacity: 0.5,
  },
  ctaLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
    flexShrink: 1,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
