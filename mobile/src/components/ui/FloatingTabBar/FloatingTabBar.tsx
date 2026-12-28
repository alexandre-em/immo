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
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import {
  fonts,
  fontSize,
  radius,
  type ColorTokens,
} from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, type IconName } from '../Icon';

export type MainTabKey = 'properties' | 'compare' | 'visit' | 'profile';

export const TAB_ICON_SIZE = 24;

export const FLOATING_TAB_BAR_CLEARANCE = 110;
export const TAB_SLOT_MIN_WIDTH = 82;
export const TAB_GAP = 8;

export interface FloatingTabItem {
  key: MainTabKey;
  label: string;
  icon: IconName;
}

export const DEFAULT_MAIN_TABS: readonly FloatingTabItem[] = [
  { key: 'properties', label: 'Biens', icon: 'properties' },
  { key: 'compare', label: 'Comparateur', icon: 'compare' },
  { key: 'visit', label: 'Visite', icon: 'visit' },
  { key: 'profile', label: 'Profil', icon: 'profile' },
];

export interface FloatingTabBarProps {
  /** Onglet actuellement actif */
  activeTab: MainTabKey;
  /** Callback appelé lors de la sélection d'un onglet */
  onTabPress: (tab: MainTabKey) => void;
  /** Liste personnalisée d'onglets (défaut: Biens, Comparateur, Visite, Profil) */
  items?: readonly FloatingTabItem[];
  /** Style additionnel sur la barre de navigation */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

interface FloatingTabButtonProps {
  item: FloatingTabItem;
  active: boolean;
  colors: ColorTokens;
  onSelect: (tab: MainTabKey) => void;
  buttonTestID: string;
}

const FloatingTabButton = memo<FloatingTabButtonProps>(
  ({ item, active, colors, onSelect, buttonTestID }) => {
    const focusAnim = useRef(new Animated.Value(active ? 1 : 0)).current;

    useEffect(() => {
      Animated.spring(focusAnim, {
        toValue: active ? 1 : 0,
        damping: 20,
        stiffness: 240,
        mass: 0.7,
        useNativeDriver: false,
      }).start();
    }, [active, focusAnim]);

    const handlePress = useCallback(() => {
      onSelect(item.key);
    }, [item.key, onSelect]);

    const pressableStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        styles.tabPressable,
        pressed && styles.pressed,
      ],
      [],
    );

    const iconWrapStyle = useMemo(() => {
      const translateY = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -7],
      });

      return [
        styles.iconWrap,
        {
          transform: [{ translateY }],
        },
      ];
    }, [focusAnim]);

    const labelWrapStyle = useMemo(() => {
      const translateY = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [5, 0],
      });

      return [
        styles.labelWrap,
        {
          opacity: focusAnim,
          transform: [{ translateY }],
        },
      ];
    }, [focusAnim]);

    const labelStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.activeLabel, { color: colors.onPersienne }],
      [colors.onPersienne],
    );

    const a11yState = useMemo(() => ({ selected: active }), [active]);

    return (
      <Pressable
        testID={buttonTestID}
        onPress={handlePress}
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={a11yState}
        style={pressableStyle}
      >
        <View testID={`${buttonTestID}-content`} style={styles.tabContent}>
          <Animated.View
            testID={`${buttonTestID}-icon-wrap`}
            style={iconWrapStyle}
          >
            <Icon
              name={item.icon}
              size={TAB_ICON_SIZE}
              color={active ? colors.onPersienne : colors.muted}
            />
          </Animated.View>
          <Animated.View
            testID={`${buttonTestID}-label-wrap`}
            pointerEvents="none"
            style={labelWrapStyle}
          >
            <Text
              testID={`${buttonTestID}-label`}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              style={labelStyle}
            >
              {item.label}
            </Text>
          </Animated.View>
        </View>
      </Pressable>
    );
  },
);

FloatingTabButton.displayName = 'FloatingTabButton';

/**
 * Carnet Immo — Barre de navigation flottante V2 (Comp07Navigation.dc.html)
 * Pilule persienne fluide (Animated.spring sur translateX) qui glisse d'un onglet à l'autre
 * sans déformer la mise en page, icône 24px fixe et libellé sous l'icône active.
 */
export const FloatingTabBar = memo<FloatingTabBarProps>(
  ({
    activeTab,
    onTabPress,
    items = DEFAULT_MAIN_TABS,
    style,
    testID = 'floating-tab-bar',
  }) => {
    const colors = useThemeColors();
    const [trackWidth, setTrackWidth] = useState<number>(0);

    const activeIndex = useMemo(() => {
      const found = items.findIndex(item => item.key === activeTab);
      return found >= 0 ? found : 0;
    }, [activeTab, items]);

    const animatedIndex = useRef(new Animated.Value(activeIndex)).current;

    useEffect(() => {
      Animated.spring(animatedIndex, {
        toValue: activeIndex,
        damping: 22,
        stiffness: 210,
        mass: 0.8,
        useNativeDriver: false,
      }).start();
    }, [activeIndex, animatedIndex]);

    const handleTrackLayout = useCallback((event: LayoutChangeEvent) => {
      const nextWidth = event.nativeEvent.layout.width;
      setTrackWidth(prev =>
        Math.abs(prev - nextWidth) > 0.5 ? nextWidth : prev,
      );
    }, []);

    const slotWidth = useMemo(() => {
      const count = Math.max(1, items.length);
      if (trackWidth <= 0) {
        return TAB_SLOT_MIN_WIDTH;
      }
      const totalGaps = Math.max(0, count - 1) * TAB_GAP;
      return Math.max(0, (trackWidth - totalGaps) / count);
    }, [items.length, trackWidth]);

    const slidingPillStyle = useMemo(() => {
      const count = Math.max(1, items.length);
      const step = slotWidth + TAB_GAP;
      const translateX =
        count > 1
          ? animatedIndex.interpolate({
              inputRange: items.map((_, i) => i),
              outputRange: items.map((_, i) => i * step),
            })
          : 0;

      return [
        styles.slidingPill,
        {
          width: slotWidth,
          backgroundColor: colors.persienne,
          transform: [{ translateX }],
        },
      ];
    }, [animatedIndex, colors.persienne, items, slotWidth]);

    const containerStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.navbar,
        {
          backgroundColor: colors.papier,
          borderColor: colors.trait,
          shadowColor: colors.ardoise,
        },
        style,
      ],
      [colors.ardoise, colors.papier, colors.trait, style],
    );

    return (
      <View testID={testID} accessibilityRole="tablist" style={containerStyle}>
        <View
          testID={`${testID}-track`}
          onLayout={handleTrackLayout}
          style={styles.tabsTrack}
        >
          <Animated.View
            testID={`${testID}-active-pill`}
            pointerEvents="none"
            style={slidingPillStyle}
          />
          {items.map(item => (
            <FloatingTabButton
              key={item.key}
              buttonTestID={`${testID}-tab-${item.key}`}
              item={item}
              active={item.key === activeTab}
              colors={colors}
              onSelect={onTabPress}
            />
          ))}
        </View>
      </View>
    );
  },
);

FloatingTabBar.displayName = 'FloatingTabBar';

const styles = StyleSheet.create({
  navbar: {
    height: 68,
    padding: 7,
    borderRadius: radius.navBar,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 6,
    justifyContent: 'center',
  },
  tabsTrack: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: TAB_GAP,
    height: 52,
  },
  slidingPill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 22,
    zIndex: 0,
  },
  tabPressable: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderRadius: 22,
    zIndex: 1,
  },
  tabContent: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  iconWrap: {
    width: TAB_ICON_SIZE,
    height: TAB_ICON_SIZE,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelWrap: {
    position: 'absolute',
    bottom: 5,
    left: 4,
    right: 4,
    alignItems: 'center',
  },
  activeLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.caption,
    lineHeight: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
