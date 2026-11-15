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

export type ScoreBarVariant = 'primary' | 'highlight';

export interface ScoreBarProps {
  /** Nom du bien ou du critère (ex: "5 impasse du Parc") */
  label: string;
  /** Score numérique (ex: 86 sur 100) */
  score: number;
  /** Score maximum (défaut: 100) */
  maxScore?: number;
  /** Variante de couleur de la jauge : "highlight" (safran, rang 1) ou "primary" (persienne) */
  variant?: ScoreBarVariant;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Barre de score pondéré V2 (Comp08Cartes.dc.html)
 * Libellé à gauche, score en Josefin Sans Bold 18pt à droite et jauge 14pt bordée en ardoise.
 */
export const ScoreBar = memo<ScoreBarProps>(
  ({
    label,
    score,
    maxScore = 100,
    variant = 'primary',
    style,
    testID = 'score-bar',
  }) => {
    const colors = useThemeColors();

    const safeMax = Math.max(1, maxScore);
    const clampedScore = Math.max(0, Math.min(safeMax, score));
    const percentage = Math.round((clampedScore / safeMax) * 100);

    const labelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.label, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const scoreTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.scoreText, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const trackStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.track,
        {
          backgroundColor: colors.papier,
          borderColor: colors.ardoise,
        },
      ],
      [colors.ardoise, colors.papier],
    );

    const fillStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.fill,
        {
          width: `${percentage}%`,
          backgroundColor:
            variant === 'highlight' ? colors.safran : colors.persienne,
        },
      ],
      [colors.persienne, colors.safran, percentage, variant],
    );

    return (
      <View
        testID={testID}
        accessibilityRole="progressbar"
        accessibilityLabel={`${label} : ${clampedScore} sur ${safeMax}`}
        accessibilityValue={{
          min: 0,
          max: safeMax,
          now: clampedScore,
        }}
        style={style}
      >
        <View style={styles.headerRow}>
          <Text testID={`${testID}-label`} numberOfLines={1} style={labelStyle}>
            {label}
          </Text>
          <Text testID={`${testID}-score`} style={scoreTextStyle}>
            {clampedScore}
          </Text>
        </View>
        <View testID={`${testID}-track`} style={trackStyle}>
          <View testID={`${testID}-fill`} style={fillStyle} />
        </View>
      </View>
    );
  },
);

ScoreBar.displayName = 'ScoreBar';

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    flex: 1,
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  scoreText: {
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
  },
  track: {
    height: 14,
    marginTop: 5,
    borderWidth: 1,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
