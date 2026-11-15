import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type PanResponderGestureState,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { fonts, radius, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

const SWIPE_UP_EXPAND_THRESHOLD = 40;
const SWIPE_DOWN_COLLAPSE_THRESHOLD = 40;
const SWIPE_DOWN_CLOSE_THRESHOLD = 80;
const SWIPE_VELOCITY_THRESHOLD = 0.5;
const DEFAULT_EXPANDED_OFFSET = 160;

export interface BottomSheetProps {
  /** Contrôle l'affichage du tiroir modal (défaut: true) */
  visible?: boolean;
  /** Titre de l'en-tête (ex: "Trier les portes") */
  title: string;
  /** Libellé du bouton d'action à droite de l'en-tête (ex: "Effacer") */
  actionLabel?: string;
  /** Callback appelé au clic sur l'action d'en-tête */
  onActionPress?: () => void;
  /** Callback appelé au clic sur le scrim ou lors d'un glissement vers le bas pour fermer */
  onClose?: () => void;
  /** Autorise la fermeture en glissant vers le bas (défaut: true) */
  swipeToClose?: boolean;
  /** Autorise l'agrandissement en glissant vers le haut (défaut: true) */
  expandable?: boolean;
  /** État agrandi initial (non-contrôlé, défaut: false) */
  defaultExpanded?: boolean;
  /** État agrandi contrôlé */
  expanded?: boolean;
  /** Callback appelé quand l'état agrandi change (glissement haut/bas) */
  onExpandChange?: (expanded: boolean) => void;
  /** Hauteur supplémentaire en px lorsque le tiroir est agrandi (défaut: 160) */
  expandedOffset?: number;
  /** Contenu du tiroir */
  children?: React.ReactNode;
  /** Style additionnel sur le conteneur scrim */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Carnet Immo — BottomSheet V2 (Comp06Messages.dc.html)
 * Tiroir modal inférieur avec coins supérieurs 28px (radii.sheetTop),
 * poignée (handle 40x4px), glissement vers le haut pour agrandir
 * et glissement vers le bas pour réduire ou fermer.
 */
export const BottomSheet = memo<BottomSheetProps>(
  ({
    visible = true,
    title,
    actionLabel,
    onActionPress,
    onClose,
    swipeToClose = true,
    expandable = true,
    defaultExpanded = false,
    expanded,
    onExpandChange,
    expandedOffset = DEFAULT_EXPANDED_OFFSET,
    children,
    style,
    testID = 'bottom-sheet',
  }) => {
    const colors = useThemeColors();
    const [internalExpanded, setInternalExpanded] =
      useState<boolean>(defaultExpanded);

    const isExpanded = expanded !== undefined ? expanded : internalExpanded;
    const effectiveExpandedOffset = expandable ? expandedOffset : 0;
    const baseOffset = isExpanded ? -effectiveExpandedOffset : 0;

    const translateY = useRef(new Animated.Value(baseOffset)).current;

    const animateTo = useCallback(
      (toValue: number) => {
        Animated.spring(translateY, {
          toValue,
          useNativeDriver: false,
          bounciness: 4,
          speed: 16,
        }).start();
      },
      [translateY],
    );

    useEffect(() => {
      animateTo(isExpanded ? -effectiveExpandedOffset : 0);
    }, [animateTo, effectiveExpandedOffset, isExpanded]);

    const updateExpandedState = useCallback(
      (nextExpanded: boolean) => {
        if (expanded === undefined) {
          setInternalExpanded(nextExpanded);
        }
        onExpandChange?.(nextExpanded);
      },
      [expanded, onExpandChange],
    );

    const clampDragPosition = useCallback(
      (dy: number): number => {
        const rawY = baseOffset + dy;
        const minTranslateY = -effectiveExpandedOffset;

        if (rawY < minTranslateY) {
          const overscroll = rawY - minTranslateY;
          return minTranslateY + overscroll * 0.2;
        }

        if (!swipeToClose && rawY > 0) {
          return rawY * 0.2;
        }

        return rawY;
      },
      [baseOffset, effectiveExpandedOffset, swipeToClose],
    );

    const handlePanRelease = useCallback(
      (
        _event: GestureResponderEvent,
        gestureState: PanResponderGestureState,
      ) => {
        const { dy, vy } = gestureState;
        const finalY = baseOffset + dy;

        if (!isExpanded) {
          if (
            expandable &&
            (dy <= -SWIPE_UP_EXPAND_THRESHOLD ||
              vy <= -SWIPE_VELOCITY_THRESHOLD)
          ) {
            updateExpandedState(true);
            animateTo(-effectiveExpandedOffset);
            return;
          }

          if (
            swipeToClose &&
            (dy >= SWIPE_DOWN_CLOSE_THRESHOLD || vy >= SWIPE_VELOCITY_THRESHOLD)
          ) {
            onClose?.();
            animateTo(0);
            return;
          }

          animateTo(0);
          return;
        }

        // Lorsqu'il est déjà agrandi (isExpanded === true)
        if (swipeToClose && finalY >= SWIPE_DOWN_CLOSE_THRESHOLD) {
          updateExpandedState(false);
          onClose?.();
          animateTo(0);
          return;
        }

        if (
          dy >= SWIPE_DOWN_COLLAPSE_THRESHOLD ||
          vy >= SWIPE_VELOCITY_THRESHOLD
        ) {
          updateExpandedState(false);
          animateTo(0);
          return;
        }

        animateTo(-effectiveExpandedOffset);
      },
      [
        animateTo,
        baseOffset,
        effectiveExpandedOffset,
        expandable,
        isExpanded,
        onClose,
        swipeToClose,
        updateExpandedState,
      ],
    );

    const panResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => false,
          onMoveShouldSetPanResponder: (_evt, gestureState) =>
            Math.abs(gestureState.dy) > 5 &&
            Math.abs(gestureState.dy) >= Math.abs(gestureState.dx),
          onPanResponderMove: (_evt, gestureState) => {
            translateY.setValue(clampDragPosition(gestureState.dy));
          },
          onPanResponderRelease: handlePanRelease,
          onPanResponderTerminate: handlePanRelease,
        }),
      [clampDragPosition, handlePanRelease, translateY],
    );

    const handleDragPanResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onPanResponderMove: (_evt, gestureState) => {
            translateY.setValue(clampDragPosition(gestureState.dy));
          },
          onPanResponderRelease: handlePanRelease,
          onPanResponderTerminate: handlePanRelease,
        }),
      [clampDragPosition, handlePanRelease, translateY],
    );

    const scrimStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.scrim, { backgroundColor: colors.scrim }, style],
      [colors.scrim, style],
    );

    const sheetStyle = useMemo(
      () => [
        styles.sheet,
        {
          backgroundColor: colors.papier,
          shadowColor: colors.ardoise,
          marginBottom: -effectiveExpandedOffset,
          paddingBottom: 24 + effectiveExpandedOffset,
          transform: [{ translateY }],
        },
      ],
      [colors.ardoise, colors.papier, effectiveExpandedOffset, translateY],
    );

    const handleBarStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.handle, { backgroundColor: colors.trait }],
      [colors.trait],
    );

    const titleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.title, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const actionTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.actionText, { color: colors.persienne }],
      [colors.persienne],
    );

    const handleScrimPress = useCallback(() => {
      onClose?.();
    }, [onClose]);

    const handleActionPress = useCallback(() => {
      onActionPress?.();
    }, [onActionPress]);

    if (!visible) {
      return null;
    }

    return (
      <View testID={testID} style={scrimStyle}>
        {onClose ? (
          <Pressable
            testID={`${testID}-backdrop`}
            accessibilityRole="button"
            accessibilityLabel="Fermer le tiroir"
            onPress={handleScrimPress}
            style={styles.backdrop}
          />
        ) : null}
        <Animated.View
          testID={`${testID}-sheet`}
          accessibilityLabel={title}
          accessibilityState={{ expanded: isExpanded }}
          style={sheetStyle}
          {...panResponder.panHandlers}
        >
          <View
            testID={`${testID}-handle-area`}
            style={styles.handleHitSlop}
            {...handleDragPanResponder.panHandlers}
          >
            <View testID={`${testID}-handle`} style={handleBarStyle} />
          </View>
          <View style={styles.headerRow}>
            <Text testID={`${testID}-title`} style={titleStyle}>
              {title}
            </Text>
            {actionLabel ? (
              <Pressable
                testID={`${testID}-action`}
                accessibilityRole="button"
                accessibilityLabel={actionLabel}
                onPress={handleActionPress}
                hitSlop={8}
              >
                <Text style={actionTextStyle}>{actionLabel}</Text>
              </Pressable>
            ) : null}
          </View>
          <View testID={`${testID}-content`} style={styles.content}>
            {children}
          </View>
        </Animated.View>
      </View>
    );
  },
);

BottomSheet.displayName = 'BottomSheet';

const styles = StyleSheet.create({
  scrim: {
    borderRadius: spacing.md,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    minHeight: 460,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    width: '100%',
    paddingTop: 10,
    paddingHorizontal: 22,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.14,
    shadowRadius: 30,
    elevation: 8,
  },
  handleHitSlop: {
    alignItems: 'center',
    paddingVertical: 4,
    marginBottom: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.pill,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  actionText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    width: '100%',
  },
});
