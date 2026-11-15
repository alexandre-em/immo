import React, { memo, useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import { fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export const RULER_VIEWBOX_WIDTH = 360;
export const SECTOR_ANCHOR_X = 190;
export const MIN_MARKER_X = 36;
export const MAX_MARKER_X = 324;
export const MIN_LABEL_SEPARATION = 38;
export const PRICE_SENSITIVITY_PX = 465;

const TICKS: readonly number[] = Array.from(
  { length: 35 },
  (_, index) => (index + 1) * 10,
);

export function formatRulerPrice(value: number): string {
  const rounded = Math.round(value);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} €`;
}

export function computePropertyMarkerX(
  propertyPricePerSqm: number,
  sectorPricePerSqm: number,
): number {
  if (sectorPricePerSqm <= 0) {
    return SECTOR_ANCHOR_X;
  }

  const ratioDiff =
    (propertyPricePerSqm - sectorPricePerSqm) / sectorPricePerSqm;
  const rawOffset = Math.round(ratioDiff * PRICE_SENSITIVITY_PX);

  if (rawOffset === 0) {
    return SECTOR_ANCHOR_X;
  }

  const sign = rawOffset > 0 ? 1 : -1;
  const effectiveOffset =
    sign * Math.max(MIN_LABEL_SEPARATION, Math.abs(rawOffset));

  return Math.max(
    MIN_MARKER_X,
    Math.min(MAX_MARKER_X, SECTOR_ANCHOR_X + effectiveOffset),
  );
}

export interface PriceRulerProps {
  /** Prix au m² du bien (ex: 4597) */
  propertyPricePerSqm: number;
  /** Prix médian au m² du secteur (ex: 4250) */
  sectorPricePerSqm: number;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — Mètre ruban comparateur de prix au m² V2 (Comp08Cartes.dc.html)
 * Compare visuellement le prix au m² du bien par rapport à la médiane du secteur.
 */
export const PriceRuler = memo<PriceRulerProps>(
  ({
    propertyPricePerSqm,
    sectorPricePerSqm,
    style,
    testID = 'price-ruler',
  }) => {
    const colors = useThemeColors();

    const propertyX = useMemo(
      () => computePropertyMarkerX(propertyPricePerSqm, sectorPricePerSqm),
      [propertyPricePerSqm, sectorPricePerSqm],
    );

    const isAboveSector = propertyPricePerSqm > sectorPricePerSqm;
    const propertyMarkerColor = isAboveSector
      ? colors.brique
      : colors.persienne;

    const propertyLabel = useMemo(
      () => formatRulerPrice(propertyPricePerSqm),
      [propertyPricePerSqm],
    );

    const sectorLabel = useMemo(
      () => formatRulerPrice(sectorPricePerSqm),
      [sectorPricePerSqm],
    );

    const a11yLabel = useMemo(
      () =>
        `Prix du bien ${Math.round(
          propertyPricePerSqm,
        )} euros du mètre carré face au secteur ${Math.round(
          sectorPricePerSqm,
        )}`,
      [propertyPricePerSqm, sectorPricePerSqm],
    );

    const containerStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.container, style],
      [style],
    );

    return (
      <View
        testID={testID}
        accessibilityRole="image"
        accessibilityLabel={a11yLabel}
        style={containerStyle}
      >
        <Svg width="100%" height={86} viewBox="0 -10 360 86">
          <Rect
            x={0}
            y={22}
            width={RULER_VIEWBOX_WIDTH}
            height={26}
            rx={8}
            fill={colors.safran}
          />
          {TICKS.map(tickX => (
            <Line
              key={tickX}
              x1={tickX}
              y1={22}
              x2={tickX}
              y2={tickX % 60 === 0 ? 42 : 34}
              stroke={colors.onSafran}
              strokeWidth={1.4}
            />
          ))}

          {/* Repère du bien */}
          <Line
            x1={propertyX}
            y1={8}
            x2={propertyX}
            y2={62}
            stroke={colors.papier}
            strokeWidth={6}
          />
          <Line
            testID={`${testID}-property-line`}
            x1={propertyX}
            y1={8}
            x2={propertyX}
            y2={62}
            stroke={propertyMarkerColor}
            strokeWidth={2.5}
          />

          {/* Repère du secteur */}
          <Line
            x1={SECTOR_ANCHOR_X}
            y1={12}
            x2={SECTOR_ANCHOR_X}
            y2={58}
            stroke={colors.papier}
            strokeWidth={6}
          />
          <Line
            testID={`${testID}-sector-line`}
            x1={SECTOR_ANCHOR_X}
            y1={12}
            x2={SECTOR_ANCHOR_X}
            y2={58}
            stroke={colors.ardoise}
            strokeWidth={2.5}
          />

          <SvgText
            testID={`${testID}-property-label`}
            x={propertyX}
            y={72}
            textAnchor="middle"
            fontSize={11}
            fontWeight="700"
            fill={propertyMarkerColor}
            fontFamily={fonts.bodyBold}
          >
            {propertyLabel}
          </SvgText>

          <SvgText
            testID={`${testID}-sector-label`}
            x={SECTOR_ANCHOR_X}
            y={6}
            textAnchor="middle"
            fontSize={11}
            fontWeight="700"
            fill={colors.ardoise}
            fontFamily={fonts.bodyBold}
          >
            {sectorLabel}
          </SvgText>
        </Svg>
      </View>
    );
  },
);

PriceRuler.displayName = 'PriceRuler';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
