import React, { memo, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { fonts, fontSize, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Button } from '../Button';
import { Icon } from '../Icon';

export interface EmptyStateProps {
  /** Titre principal (défaut: "Aucun bien pour l'instant") */
  title?: string;
  /** Description sous le titre */
  description?: string;
  /** Libellé du bouton d'action (défaut: "Ajouter un bien") */
  actionLabel?: string;
  /** Callback appelé au clic sur le bouton d'action */
  onActionPress?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — État vide V2 avec illustration de porte ouverte (Comp08Cartes.dc.html)
 */
export const EmptyState = memo<EmptyStateProps>(
  ({
    title = "Aucun bien pour l'instant",
    description = 'Ajoutez votre premier bien pour suivre vos visites et vos documents.',
    actionLabel = 'Ajouter un bien',
    onActionPress,
    style,
    testID = 'empty-state',
  }) => {
    const colors = useThemeColors();

    const containerStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.emptyContainer,
        {
          backgroundColor: colors.papier,
          borderColor: colors.trait,
        },
        style,
      ],
      [colors.papier, colors.trait, style],
    );

    const titleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.emptyTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const descriptionStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.emptyDescription, { color: colors.muted }],
      [colors.muted],
    );

    const addIcon = useMemo(
      () => <Icon name="add" size={20} color={colors.onSafran} />,
      [colors.onSafran],
    );

    return (
      <View testID={testID} style={containerStyle}>
        <Svg
          testID={`${testID}-illustration`}
          width={140}
          height={120}
          viewBox="0 0 140 120"
          fill="none"
          accessibilityRole="image"
          accessibilityLabel="Illustration porte ouverte"
        >
          <Rect
            x={14}
            y={96}
            width={112}
            height={6}
            rx={3}
            fill={colors.trait}
          />
          <Path
            d="M38 96V34a8 8 0 018-8h30l22 8v62z"
            fill={colors.papier}
            stroke={colors.ardoise}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Path d="M76 26l22 8v62" stroke={colors.ardoise} strokeWidth={2.5} />
          <Path d="M76 26v70" stroke={colors.ardoise} strokeWidth={2.5} />
          <Path
            d="M76 30l-26 6v60l26 0z"
            fill={colors.safran}
            stroke={colors.ardoise}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Circle cx={68} cy={64} r={3} fill={colors.ardoise} />
        </Svg>

        <Text testID={`${testID}-title`} style={titleStyle}>
          {title}
        </Text>
        <Text testID={`${testID}-description`} style={descriptionStyle}>
          {description}
        </Text>
        <Button
          testID={`${testID}-action`}
          title={actionLabel}
          variant="accent"
          icon={addIcon}
          onPress={onActionPress}
        />
      </View>
    );
  },
);

EmptyState.displayName = 'EmptyState';

export interface SpinningDoorIconProps {
  size?: number;
  color?: string;
  knobColor?: string;
  testID?: string;
}

/**
 * Icône de porte battante animée pour les chargements d'analyse IA (Comp08Cartes.dc.html)
 */
export const SpinningDoorIcon = memo<SpinningDoorIconProps>(
  ({ size = 56, color, knobColor, testID = 'spinning-door-icon' }) => {
    const colors = useThemeColors();
    const swingAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(swingAnim, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
          }),
          Animated.timing(swingAnim, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
          }),
        ]),
      );
      animation.start();
      return () => {
        animation.stop();
      };
    }, [swingAnim]);

    const effectiveColor = color ?? colors.ardoise;
    const effectiveKnobColor = knobColor ?? colors.papier;

    const containerStyle = useMemo(
      () => [
        styles.spinningWrapper,
        {
          width: size,
          height: size,
        },
      ],
      [size],
    );

    const animatedLeafStyle = useMemo(() => {
      const scaleX = swingAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0.35],
      });
      // Pivot sur le montant gauche de la porte (x = 5 sur viewBox 24)
      const hingeOffset = (5 / 24 - 0.5) * size;

      return [
        StyleSheet.absoluteFill,
        {
          transform: [
            { translateX: hingeOffset },
            { scaleX },
            { translateX: -hingeOffset },
          ],
        },
      ];
    }, [size, swingAnim]);

    return (
      <View testID={testID} style={containerStyle}>
        <Svg
          testID={`${testID}-frame`}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
        >
          <Rect
            x={5}
            y={4}
            width={14}
            height={16}
            rx={2}
            stroke={effectiveColor}
            strokeWidth={1.6}
            opacity={0.4}
          />
        </Svg>
        <Animated.View testID={`${testID}-leaf`} style={animatedLeafStyle}>
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Rect
              x={5}
              y={4}
              width={14}
              height={16}
              rx={2}
              fill={effectiveColor}
              opacity={0.9}
            />
            <Circle cx={16} cy={12.5} r={1.1} fill={effectiveKnobColor} />
          </Svg>
        </Animated.View>
      </View>
    );
  },
);

SpinningDoorIcon.displayName = 'SpinningDoorIcon';

export type AnalysisStepState = 'done' | 'active' | 'pending';

export interface AnalysisStepItem {
  key: string;
  label: string;
  state: AnalysisStepState;
}

export const DEFAULT_ANALYSIS_STEPS: readonly AnalysisStepItem[] = [
  { key: 'docs', label: 'Documents lus', state: 'done' },
  { key: 'sector', label: 'Comparaison avec le secteur', state: 'active' },
  { key: 'negotiation', label: 'Points de négociation', state: 'pending' },
];

export interface AnalysisLoaderProps {
  /** Titre de l'analyse en cours (ex: "Lecture du PV d'AG 2025") */
  title: string;
  /** Sous-titre estimatif (ex: "Environ 20 secondes") */
  subtitle?: string;
  /** Liste des étapes d'avancement */
  steps?: readonly AnalysisStepItem[];
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

export const AnalysisLoader = memo<AnalysisLoaderProps>(
  ({
    title,
    subtitle = 'Environ 20 secondes',
    steps = DEFAULT_ANALYSIS_STEPS,
    style,
    testID = 'analysis-loader',
  }) => {
    const colors = useThemeColors();

    const titleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.loaderTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const subtitleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.loaderSubtitle, { color: colors.muted }],
      [colors.muted],
    );

    const doneBoxStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.stepBox,
        {
          backgroundColor: colors.persienne,
          borderColor: colors.persienne,
        },
      ],
      [colors.persienne],
    );

    const pendingBoxStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.stepBox,
        {
          backgroundColor: 'transparent',
          borderColor: colors.muted,
        },
      ],
      [colors.muted],
    );

    const stepActiveTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.stepLabel, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const stepPendingTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.stepLabel, { color: colors.muted }],
      [colors.muted],
    );

    return (
      <View testID={testID} style={[styles.loaderContainer, style]}>
        <View style={styles.loaderHeaderRow}>
          <SpinningDoorIcon testID={`${testID}-door`} size={56} />
          <View style={styles.loaderTextCol}>
            <Text testID={`${testID}-title`} style={titleStyle}>
              {title}
            </Text>
            {subtitle ? (
              <Text testID={`${testID}-subtitle`} style={subtitleStyle}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.stepsCol}>
          {steps.map(step => {
            const isPending = step.state === 'pending';
            return (
              <View
                key={step.key}
                testID={`${testID}-step-${step.key}`}
                style={styles.stepRow}
              >
                {step.state === 'done' ? (
                  <View style={doneBoxStyle}>
                    <Icon name="check" size={16} color={colors.onPersienne} />
                  </View>
                ) : null}
                {step.state === 'active' ? (
                  <View style={styles.activeIconSlot}>
                    <SpinningDoorIcon size={24} />
                  </View>
                ) : null}
                {isPending ? <View style={pendingBoxStyle} /> : null}
                <Text
                  style={isPending ? stepPendingTextStyle : stepActiveTextStyle}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  },
);

AnalysisLoader.displayName = 'AnalysisLoader';

export interface PropertyCardSkeletonProps {
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Squelette de chargement d'une ligne/carte de bien (Comp08Cartes.dc.html)
 */
export const PropertyCardSkeleton = memo<PropertyCardSkeletonProps>(
  ({ style, testID = 'property-card-skeleton' }) => {
    const colors = useThemeColors();
    const pulseAnim = useRef(new Animated.Value(0.45)).current;

    useEffect(() => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.85,
            duration: 900,
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.45,
            duration: 900,
            useNativeDriver: false,
          }),
        ]),
      );
      animation.start();
      return () => {
        animation.stop();
      };
    }, [pulseAnim]);

    const thumbStyle = useMemo(
      () => [
        styles.skeletonThumb,
        {
          backgroundColor: colors.trait,
          opacity: pulseAnim,
        },
      ],
      [colors.trait, pulseAnim],
    );

    const line1Style = useMemo(
      () => [
        styles.skeletonLine1,
        {
          backgroundColor: colors.trait,
          opacity: pulseAnim,
        },
      ],
      [colors.trait, pulseAnim],
    );

    const line2Style = useMemo(
      () => [
        styles.skeletonLine2,
        {
          backgroundColor: colors.trait,
          opacity: pulseAnim,
        },
      ],
      [colors.trait, pulseAnim],
    );

    const line3Style = useMemo(
      () => [
        styles.skeletonLine3,
        {
          backgroundColor: colors.trait,
          opacity: pulseAnim,
        },
      ],
      [colors.trait, pulseAnim],
    );

    return (
      <View
        testID={testID}
        accessibilityLabel="Chargement du bien en cours"
        style={[styles.skeletonRow, style]}
      >
        <Animated.View testID={`${testID}-thumb`} style={thumbStyle} />
        <View style={styles.skeletonLinesCol}>
          <Animated.View testID={`${testID}-line-1`} style={line1Style} />
          <Animated.View testID={`${testID}-line-2`} style={line2Style} />
          <Animated.View testID={`${testID}-line-3`} style={line3Style} />
        </View>
      </View>
    );
  },
);

PropertyCardSkeleton.displayName = 'PropertyCardSkeleton';

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 28,
    borderWidth: 1,
    borderRadius: radius.list,
    gap: 16,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitleSm,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDescription: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 21,
    maxWidth: 300,
    textAlign: 'center',
    marginBottom: 4,
  },
  spinningWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderContainer: {
    gap: 20,
  },
  loaderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  loaderTextCol: {
    flex: 1,
  },
  loaderTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    fontWeight: '700',
  },
  loaderSubtitle: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    marginTop: 4,
  },
  stepsCol: {
    gap: 4,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 44,
  },
  stepBox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconSlot: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: 16,
  },
  skeletonThumb: {
    width: 96,
    height: 96,
    borderRadius: 14,
  },
  skeletonLinesCol: {
    flex: 1,
    gap: 10,
    paddingTop: 6,
  },
  skeletonLine1: {
    height: 16,
    width: '80%',
    borderRadius: radius.sm,
  },
  skeletonLine2: {
    height: 12,
    width: '55%',
    borderRadius: radius.sm,
  },
  skeletonLine3: {
    height: 22,
    width: '40%',
    borderRadius: radius.sm,
  },
});
