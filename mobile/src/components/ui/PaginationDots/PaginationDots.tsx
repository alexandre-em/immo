import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { fonts, fontSize, type ColorTokens } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export const INACTIVE_DOT_WIDTH = 8;
export const ACTIVE_DOT_WIDTH = 22;
export const DOT_STEP_DURATION_MS = 120;

export interface PaginationDotsProps {
  /** Nombre total d'éléments (ex: 5 photos) */
  total: number;
  /** Index actif (base 0, ex: 0 pour la 1re photo) */
  currentIndex: number;
  /** Affiche le texte "Photo X sur Y" à gauche des points (défaut: true) */
  showLabel?: boolean;
  /** Préfixe du libellé (défaut: "Photo") */
  labelPrefix?: string;
  /** Callback optionnel appelé au clic sur un point */
  onSelectIndex?: (index: number) => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

interface DotItemProps {
  index: number;
  active: boolean;
  animatedIndex: Animated.Value;
  colors: ColorTokens;
  onSelectIndex?: (index: number) => void;
  dotTestID: string;
}

const DotItem = memo<DotItemProps>(
  ({ index, active, animatedIndex, colors, onSelectIndex, dotTestID }) => {
    const animatedDotStyle = useMemo(() => {
      const width = animatedIndex.interpolate({
        inputRange: [index - 1, index, index + 1],
        outputRange: [INACTIVE_DOT_WIDTH, ACTIVE_DOT_WIDTH, INACTIVE_DOT_WIDTH],
        extrapolate: 'clamp',
      });

      const backgroundColor = animatedIndex.interpolate({
        inputRange: [index - 1, index, index + 1],
        outputRange: [colors.trait, colors.ardoise, colors.trait],
        extrapolate: 'clamp',
      });

      return [styles.dot, { width, backgroundColor }];
    }, [animatedIndex, colors.ardoise, colors.trait, index]);

    const a11yState = useMemo(() => ({ selected: active }), [active]);

    const handlePress = useCallback(() => {
      onSelectIndex?.(index);
    }, [index, onSelectIndex]);

    if (onSelectIndex) {
      return (
        <Pressable
          testID={dotTestID}
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={`Élément ${index + 1}`}
          accessibilityState={a11yState}
          hitSlop={6}
        >
          <Animated.View
            testID={`${dotTestID}-pill`}
            style={animatedDotStyle}
          />
        </Pressable>
      );
    }

    return (
      <Animated.View
        testID={dotTestID}
        accessibilityState={a11yState}
        style={animatedDotStyle}
      />
    );
  },
);

DotItem.displayName = 'DotItem';

/**
 * Carnet Immo — Indicateur de pagination V2 (Comp07Navigation.dc.html)
 * Libellé "Photo 1 sur 5" à gauche + points animés (8×8pt inactif, 22×8pt actif).
 * Lorsqu'un point est sélectionné, l'état actif parcourt progressivement
 * chaque point intermédiaire depuis le point précédent jusqu'au point cible.
 */
export const PaginationDots = memo<PaginationDotsProps>(
  ({
    total,
    currentIndex,
    showLabel = true,
    labelPrefix = 'Photo',
    onSelectIndex,
    style,
    testID = 'pagination-dots',
  }) => {
    const colors = useThemeColors();

    const safeTotal = Math.max(0, total);
    const clampedIndex =
      safeTotal > 0 ? Math.max(0, Math.min(safeTotal - 1, currentIndex)) : 0;

    const animatedIndex = useRef(new Animated.Value(clampedIndex)).current;
    const prevIndexRef = useRef(clampedIndex);

    useEffect(() => {
      const distance = Math.abs(clampedIndex - prevIndexRef.current);
      prevIndexRef.current = clampedIndex;

      if (distance === 0) {
        animatedIndex.setValue(clampedIndex);
        return;
      }

      Animated.timing(animatedIndex, {
        toValue: clampedIndex,
        duration: Math.min(480, Math.max(180, distance * DOT_STEP_DURATION_MS)),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }, [animatedIndex, clampedIndex]);

    const indices = useMemo(
      () => Array.from({ length: safeTotal }, (_, i) => i),
      [safeTotal],
    );

    const containerStyle = useMemo<StyleProp<ViewStyle>>(
      () => [showLabel ? styles.rowWithLabel : styles.dotsOnlyRow, style],
      [showLabel, style],
    );

    const labelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.caption, { color: colors.muted }],
      [colors.muted],
    );

    if (safeTotal === 0) {
      return null;
    }

    const labelText = `${labelPrefix} ${clampedIndex + 1} sur ${safeTotal}`;

    return (
      <View
        testID={testID}
        accessibilityLabel={labelText}
        style={containerStyle}
      >
        {showLabel ? (
          <Text testID={`${testID}-label`} style={labelStyle}>
            {labelText}
          </Text>
        ) : null}

        <View testID={`${testID}-dots`} style={styles.dotsRow}>
          {indices.map(index => (
            <DotItem
              key={index}
              dotTestID={`${testID}-dot-${index}`}
              index={index}
              active={index === clampedIndex}
              animatedIndex={animatedIndex}
              colors={colors}
              onSelectIndex={onSelectIndex}
            />
          ))}
        </View>
      </View>
    );
  },
);

PaginationDots.displayName = 'PaginationDots';

const styles = StyleSheet.create({
  rowWithLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  dotsOnlyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caption: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
