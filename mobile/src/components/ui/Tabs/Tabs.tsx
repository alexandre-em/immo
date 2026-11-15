import React, { memo, useCallback, useMemo } from 'react';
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

import { fonts, fontSize, type ColorTokens } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
  /** Met en valeur le texte de l'onglet en vert persienne gras même lorsqu'il n'est pas actif (ex: "Négociation") */
  accent?: boolean;
}

export interface TabsProps<T extends string = string> {
  /** Liste des onglets à afficher */
  items: readonly TabItem<T>[];
  /** Clé de l'onglet actuellement actif */
  activeKey: T;
  /** Callback appelé lors de la sélection d'un onglet */
  onSelect: (key: T) => void;
  /** Style additionnel sur la barre d'onglets */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

interface TabButtonProps<T extends string> {
  item: TabItem<T>;
  active: boolean;
  colors: ColorTokens;
  onSelect: (key: T) => void;
  buttonTestID: string;
}

const TabButtonInner = <T extends string>({
  item,
  active,
  colors,
  onSelect,
  buttonTestID,
}: TabButtonProps<T>) => {
  const handlePress = useCallback(() => {
    onSelect(item.key);
  }, [item.key, onSelect]);

  const activeBorderStyle = useMemo<ViewStyle>(
    () => ({
      borderBottomColor: active ? colors.safran : 'transparent',
    }),
    [active, colors.safran],
  );

  const pressableStyle = useCallback(
    ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
      styles.tabItem,
      activeBorderStyle,
      pressed && styles.pressed,
    ],
    [activeBorderStyle],
  );

  const labelStyle = useMemo<StyleProp<TextStyle>>(() => {
    if (active) {
      return [
        styles.tabLabel,
        {
          color: colors.ardoise,
          fontFamily: fonts.bodyBold,
          fontWeight: '700',
        },
      ];
    }
    if (item.accent) {
      return [
        styles.tabLabel,
        {
          color: colors.persienne,
          fontFamily: fonts.bodyBold,
          fontWeight: '700',
        },
      ];
    }
    return [
      styles.tabLabel,
      {
        color: colors.muted,
        fontFamily: fonts.body,
        fontWeight: '400',
      },
    ];
  }, [active, colors.ardoise, colors.muted, colors.persienne, item.accent]);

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
      <Text testID={`${buttonTestID}-label`} style={labelStyle}>
        {item.label}
      </Text>
    </Pressable>
  );
};

const TabButton = memo(TabButtonInner) as typeof TabButtonInner;

/**
 * Carnet Immo — Onglets de fiche V2 (Comp07Navigation.dc.html)
 * Soulignement safran 3px sur l'onglet actif, support de l'accent persienne ("Négociation").
 */
function TabsComponent<T extends string = string>({
  items,
  activeKey,
  onSelect,
  style,
  testID = 'tabs',
}: TabsProps<T>) {
  const colors = useThemeColors();

  const containerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [styles.tabsBar, { borderBottomColor: colors.trait }, style],
    [colors.trait, style],
  );

  return (
    <View testID={testID} accessibilityRole="tablist" style={containerStyle}>
      {items.map(item => (
        <TabButton
          key={item.key}
          buttonTestID={`${testID}-item-${item.key}`}
          item={item}
          active={item.key === activeKey}
          colors={colors}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

export const Tabs = memo(TabsComponent) as typeof TabsComponent;

const styles = StyleSheet.create({
  tabsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    borderBottomWidth: 1,
  },
  tabItem: {
    minHeight: 46,
    justifyContent: 'center',
    marginBottom: -1,
    borderBottomWidth: 3,
  },
  tabLabel: {
    fontSize: fontSize.body,
  },
  pressed: {
    opacity: 0.75,
  },
});
