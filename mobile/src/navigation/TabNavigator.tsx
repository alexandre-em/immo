import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { ColorTokens, fonts } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { TabParamList } from './types';
import { PropertiesListScreen } from '../screens/PropertiesListScreen';
import { ComparisonScreen } from '../screens/ComparisonScreen';
import { PurchasesScreen } from '../screens/PurchasesScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<TabParamList>();

// TODO: swap these text glyphs for a real icon set (react-native-vector-icons or
// a small custom SVG set) once native asset linking is verified end to end.
const TAB_GLYPH: Record<keyof TabParamList, string> = {
  Properties: '⌂',
  Compare: '▤',
  Purchases: '€',
  Profile: '☺',
};

// Display labels stay French — the app's audience is French speakers.
const TAB_LABEL: Record<keyof TabParamList, string> = {
  Properties: 'Biens',
  Compare: 'Comparer',
  Purchases: 'Achats',
  Profile: 'Profil',
};

function TabIcon({
  route,
  focused,
  colors,
  styles,
}: {
  route: keyof TabParamList;
  focused: boolean;
  colors: ColorTokens;
  styles: ReturnType<typeof makeStyles>;
}) {
  const color = focused ? colors.accent : colors.inkMuted;
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.glyph, { color }]}>{TAB_GLYPH[route]}</Text>
      <Text
        style={[
          styles.label,
          { color, fontFamily: focused ? fonts.semibold : fonts.medium },
        ]}
      >
        {TAB_LABEL[route]}
      </Text>
    </View>
  );
}

export function TabNavigator() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        // eslint-disable-next-line react/no-unstable-nested-components -- required render-prop shape from React Navigation's screenOptions API; TabIcon itself is a stable, module-level component.
        tabBarIcon: ({ focused }) => (
          <TabIcon
            route={route.name as keyof TabParamList}
            focused={focused}
            colors={colors}
            styles={styles}
          />
        ),
      })}
    >
      <Tab.Screen name="Properties" component={PropertiesListScreen} />
      <Tab.Screen name="Compare" component={ComparisonScreen} />
      <Tab.Screen name="Purchases" component={PurchasesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    tabBar: {
      height: 66,
      backgroundColor: colors.surface,
      borderTopColor: colors.line,
      borderTopWidth: 1,
    },
    iconWrap: { alignItems: 'center', gap: 3, paddingTop: 6 },
    glyph: { fontSize: 18 },
    label: { fontSize: 10 },
  });
