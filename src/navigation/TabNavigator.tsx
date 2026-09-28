import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import {colors, fonts} from '../theme/tokens';
import {TabParamList} from './types';
import {BiensListScreen} from '../screens/BiensListScreen';
import {ComparateurScreen} from '../screens/ComparateurScreen';
import {ProfilScreen} from '../screens/ProfilScreen';
import {VisiteTabScreen} from '../screens/VisiteTabScreen';

const Tab = createBottomTabNavigator<TabParamList>();

// TODO: swap these text glyphs for a real icon set (react-native-vector-icons or
// a small custom SVG set) once native asset linking is verified end to end.
const TAB_GLYPH: Record<keyof TabParamList, string> = {
  Biens: '⌂',
  Comparer: '▤',
  VisiteTab: '◎',
  Profil: '☺',
};

const TAB_LABEL: Record<keyof TabParamList, string> = {
  Biens: 'Biens',
  Comparer: 'Comparer',
  VisiteTab: 'Visite',
  Profil: 'Profil',
};

function TabIcon({route, focused}: {route: keyof TabParamList; focused: boolean}) {
  const color = focused ? colors.accent : colors.inkMuted;
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.glyph, {color}]}>{TAB_GLYPH[route]}</Text>
      <Text style={[styles.label, {color, fontFamily: focused ? fonts.semibold : fonts.medium}]}>
        {TAB_LABEL[route]}
      </Text>
    </View>
  );
}

export function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({focused}) => (
          <TabIcon route={route.name as keyof TabParamList} focused={focused} />
        ),
      })}>
      <Tab.Screen name="Biens" component={BiensListScreen} />
      <Tab.Screen name="Comparer" component={ComparateurScreen} />
      <Tab.Screen name="VisiteTab" component={VisiteTabScreen} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 66,
    backgroundColor: colors.surface,
    borderTopColor: colors.line,
    borderTopWidth: 1,
  },
  iconWrap: {alignItems: 'center', gap: 3, paddingTop: 6},
  glyph: {fontSize: 18},
  label: {fontSize: 10},
});
