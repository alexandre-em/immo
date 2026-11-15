import React, { memo, useCallback, useMemo, useRef } from 'react';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { fonts, fontSize, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface RangeSliderProps {
  /** Valeur minimale de la plage totale (ex: 100000) */
  min: number;
  /** Valeur maximale de la plage totale (ex: 600000) */
  max: number;
  /** Borne basse sélectionnée (ex: 250000) */
  low: number;
  /** Borne haute sélectionnée (ex: 400000) */
  high: number;
  /** Pas d'incrémentation (défaut: 5000) */
  step?: number;
  /** Libellé affiché au-dessus du curseur (ex: "Budget") */
  label?: string;
  /** Unité affichée après chaque montant (défaut: "€") */
  unit?: string;
  /** Fonction de formatage personnalisée des valeurs affichées */
  formatValue?: (val: number) => string;
  /** Callback appelé lorsque la plage [low, high] change */
  onChange?: (nextRange: [number, number]) => void;
  /** État désactivé */
  disabled?: boolean;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

const DEFAULT_A11Y_ACTIONS = [
  { name: 'increment', label: 'Augmenter' },
  { name: 'decrement', label: 'Diminuer' },
] as const;

export function formatFrenchNumber(val: number, unit = '€'): string {
  const rounded = Math.round(val);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return unit ? `${formatted} ${unit}` : formatted;
}

const clampAndSnap = (
  raw: number,
  minBound: number,
  maxBound: number,
  step: number,
): number => {
  const stepped = Math.round(raw / step) * step;
  return Math.max(minBound, Math.min(maxBound, stepped));
};

/**
 * Carnet Immo — Curseur de plage (RangeSlider) V2 (Comp03Champs.dc.html)
 * Double poignée 26×26pt sur piste 6pt avec affichage des valeurs dessous.
 */
export const RangeSlider = memo<RangeSliderProps>(
  ({
    min,
    max,
    low,
    high,
    step = 5000,
    label,
    unit = '€',
    formatValue,
    onChange,
    disabled = false,
    style,
    testID,
  }) => {
    const colors = useThemeColors();
    const trackWidthRef = useRef<number>(0);

    const safeRange = Math.max(1, max - min);
    const clampedLow = Math.max(min, Math.min(high, low));
    const clampedHigh = Math.max(clampedLow, Math.min(max, high));

    const lowRatio = (clampedLow - min) / safeRange;
    const highRatio = (clampedHigh - min) / safeRange;

    const lowPercent = Math.max(0, Math.min(100, lowRatio * 100));
    const highPercent = Math.max(lowPercent, Math.min(100, highRatio * 100));

    const latestPropsRef = useRef({
      min,
      max,
      clampedLow,
      clampedHigh,
      step,
      disabled,
      onChange,
      safeRange,
    });
    latestPropsRef.current = {
      min,
      max,
      clampedLow,
      clampedHigh,
      step,
      disabled,
      onChange,
      safeRange,
    };

    const startLowRef = useRef(clampedLow);
    const startHighRef = useRef(clampedHigh);

    const handleTrackLayout = useCallback((e: LayoutChangeEvent) => {
      trackWidthRef.current = e.nativeEvent.layout.width;
    }, []);

    const lowPanResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => !latestPropsRef.current.disabled,
          onMoveShouldSetPanResponder: () => !latestPropsRef.current.disabled,
          onPanResponderGrant: () => {
            startLowRef.current = latestPropsRef.current.clampedLow;
          },
          onPanResponderMove: (_evt, gestureState) => {
            const {
              min: curMin,
              clampedHigh: curHigh,
              step: curStep,
              disabled: isDisabled,
              onChange: cb,
              safeRange: range,
            } = latestPropsRef.current;
            if (isDisabled || !cb || trackWidthRef.current <= 0) {
              return;
            }
            const deltaValue =
              (gestureState.dx / trackWidthRef.current) * range;
            const nextLow = clampAndSnap(
              startLowRef.current + deltaValue,
              curMin,
              curHigh,
              curStep,
            );
            if (nextLow !== latestPropsRef.current.clampedLow) {
              cb([nextLow, curHigh]);
            }
          },
        }),
      [],
    );

    const highPanResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => !latestPropsRef.current.disabled,
          onMoveShouldSetPanResponder: () => !latestPropsRef.current.disabled,
          onPanResponderGrant: () => {
            startHighRef.current = latestPropsRef.current.clampedHigh;
          },
          onPanResponderMove: (_evt, gestureState) => {
            const {
              max: curMax,
              clampedLow: curLow,
              step: curStep,
              disabled: isDisabled,
              onChange: cb,
              safeRange: range,
            } = latestPropsRef.current;
            if (isDisabled || !cb || trackWidthRef.current <= 0) {
              return;
            }
            const deltaValue =
              (gestureState.dx / trackWidthRef.current) * range;
            const nextHigh = clampAndSnap(
              startHighRef.current + deltaValue,
              curLow,
              curMax,
              curStep,
            );
            if (nextHigh !== latestPropsRef.current.clampedHigh) {
              cb([curLow, nextHigh]);
            }
          },
        }),
      [],
    );

    const handleLowAccessibilityAction = useCallback(
      (event: AccessibilityActionEvent) => {
        if (disabled || !onChange) {
          return;
        }
        if (event.nativeEvent.actionName === 'increment') {
          const nextLow = clampAndSnap(
            clampedLow + step,
            min,
            clampedHigh,
            step,
          );
          onChange([nextLow, clampedHigh]);
        } else if (event.nativeEvent.actionName === 'decrement') {
          const nextLow = clampAndSnap(
            clampedLow - step,
            min,
            clampedHigh,
            step,
          );
          onChange([nextLow, clampedHigh]);
        }
      },
      [clampedHigh, clampedLow, disabled, min, onChange, step],
    );

    const handleHighAccessibilityAction = useCallback(
      (event: AccessibilityActionEvent) => {
        if (disabled || !onChange) {
          return;
        }
        if (event.nativeEvent.actionName === 'increment') {
          const nextHigh = clampAndSnap(
            clampedHigh + step,
            clampedLow,
            max,
            step,
          );
          onChange([clampedLow, nextHigh]);
        } else if (event.nativeEvent.actionName === 'decrement') {
          const nextHigh = clampAndSnap(
            clampedHigh - step,
            clampedLow,
            max,
            step,
          );
          onChange([clampedLow, nextHigh]);
        }
      },
      [clampedHigh, clampedLow, disabled, max, onChange, step],
    );

    const formattedLow = useMemo(
      () =>
        formatValue
          ? formatValue(clampedLow)
          : formatFrenchNumber(clampedLow, unit),
      [clampedLow, formatValue, unit],
    );

    const formattedHigh = useMemo(
      () =>
        formatValue
          ? formatValue(clampedHigh)
          : formatFrenchNumber(clampedHigh, unit),
      [clampedHigh, formatValue, unit],
    );

    const labelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.label, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const trackStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.track, { backgroundColor: colors.trait }],
      [colors.trait],
    );

    const fillStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.fill,
        {
          left: `${lowPercent}%`,
          width: `${highPercent - lowPercent}%`,
          backgroundColor: colors.persienne,
        },
      ],
      [colors.persienne, highPercent, lowPercent],
    );

    const lowThumbStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.thumb,
        {
          left: `${lowPercent}%`,
          backgroundColor: colors.papier,
          borderColor: colors.persienne,
          shadowColor: colors.ardoise,
        },
      ],
      [colors.ardoise, colors.papier, colors.persienne, lowPercent],
    );

    const highThumbStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.thumb,
        {
          left: `${highPercent}%`,
          backgroundColor: colors.papier,
          borderColor: colors.persienne,
          shadowColor: colors.ardoise,
        },
      ],
      [colors.ardoise, colors.papier, colors.persienne, highPercent],
    );

    const valueTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.valueText, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const lowA11yValue = useMemo(
      () => ({
        min,
        max: clampedHigh,
        now: clampedLow,
        text: formattedLow,
      }),
      [clampedHigh, clampedLow, formattedLow, min],
    );

    const highA11yValue = useMemo(
      () => ({
        min: clampedLow,
        max,
        now: clampedHigh,
        text: formattedHigh,
      }),
      [clampedHigh, clampedLow, formattedHigh, max],
    );

    return (
      <View
        style={[styles.container, disabled && styles.disabled, style]}
        testID={testID}
      >
        {label ? <Text style={labelStyle}>{label}</Text> : null}

        <View style={styles.sliderArea}>
          <View
            testID={testID ? `${testID}-track` : 'range-slider-track'}
            onLayout={handleTrackLayout}
            style={trackStyle}
          >
            <View
              testID={testID ? `${testID}-fill` : 'range-slider-fill'}
              style={fillStyle}
            />

            <View
              testID={testID ? `${testID}-thumb-low` : 'range-slider-thumb-low'}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={
                label ? `${label} minimum` : 'Valeur minimale'
              }
              accessibilityValue={lowA11yValue}
              accessibilityActions={DEFAULT_A11Y_ACTIONS}
              onAccessibilityAction={handleLowAccessibilityAction}
              style={lowThumbStyle}
              {...lowPanResponder.panHandlers}
            />

            <View
              testID={
                testID ? `${testID}-thumb-high` : 'range-slider-thumb-high'
              }
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={
                label ? `${label} maximum` : 'Valeur maximale'
              }
              accessibilityValue={highA11yValue}
              accessibilityActions={DEFAULT_A11Y_ACTIONS}
              onAccessibilityAction={handleHighAccessibilityAction}
              style={highThumbStyle}
              {...highPanResponder.panHandlers}
            />
          </View>

          <View style={styles.valuesRow}>
            <Text
              testID={testID ? `${testID}-value-low` : 'range-slider-value-low'}
              style={valueTextStyle}
            >
              {formattedLow}
            </Text>
            <Text
              testID={
                testID ? `${testID}-value-high` : 'range-slider-value-high'
              }
              style={valueTextStyle}
            >
              {formattedHigh}
            </Text>
          </View>
        </View>
      </View>
    );
  },
);

RangeSlider.displayName = 'RangeSlider';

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
  sliderArea: {
    paddingTop: 6,
  },
  track: {
    position: 'relative',
    height: 6,
    borderRadius: 3,
    marginVertical: 14,
    marginHorizontal: 13,
  },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute',
    top: -10,
    width: 26,
    height: 26,
    marginLeft: -13,
    borderRadius: 13,
    borderWidth: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 3,
  },
  valuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  valueText: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  disabled: {
    opacity: 0.5,
  },
});
