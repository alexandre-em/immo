import React, { memo, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { fonts, fontSize, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export type StatCardTone = 'default' | 'good' | 'warning' | 'danger';

export interface StatCardProps {
  /** Valeur principale mise en avant (ex: "4 597 €", "+8 %") */
  value: string;
  /** Libellé descriptif sous la valeur (ex: "Prix au m²", "Écart avec le secteur") */
  label: string;
  /** Couleur sémantique de la valeur (défaut: "default" -> ardoise) */
  tone?: StatCardTone;
  /** Style additionnel sur la carte */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Carte de chiffre clé V2 (Comp08Cartes.dc.html)
 * Affiche un indicateur clé (ex: Prix au m², Écart avec le secteur) en Josefin Sans Bold.
 */
export const StatCard = memo<StatCardProps>(
  ({ value, label, tone = 'default', style, testID = 'stat-card' }) => {
    const colors = useThemeColors();

    const containerStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.card,
        {
          backgroundColor: colors.papier,
          borderColor: colors.trait,
        },
        style,
      ],
      [colors.papier, colors.trait, style],
    );

    const valueColor = useMemo(() => {
      switch (tone) {
        case 'good':
          return colors.persienne;
        case 'warning':
          return colors.ocre;
        case 'danger':
          return colors.brique;
        case 'default':
        default:
          return colors.ardoise;
      }
    }, [colors.ardoise, colors.brique, colors.ocre, colors.persienne, tone]);

    const valueStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.value, { color: valueColor }],
      [valueColor],
    );

    const labelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.label, { color: colors.muted }],
      [colors.muted],
    );

    return (
      <View
        testID={testID}
        accessibilityLabel={`${label} : ${value}`}
        style={containerStyle}
      >
        <Text testID={`${testID}-value`} style={valueStyle}>
          {value}
        </Text>
        <Text testID={`${testID}-label`} style={labelStyle}>
          {label}
        </Text>
      </View>
    );
  },
);

StatCard.displayName = 'StatCard';

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 20,
    borderRadius: radius.list,
    borderWidth: 1,
  },
  value: {
    fontFamily: fonts.display,
    fontSize: fontSize.price,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    marginTop: 8,
  },
});
