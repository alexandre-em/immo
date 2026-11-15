import React, { memo, useCallback, useMemo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  FloatingTabBar,
  type MainTabKey,
} from '../components/ui/FloatingTabBar';
import { ScreenPlaceholder } from '../screens/ScreenPlaceholder';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_SCREEN_OPTIONS = {
  headerShown: false,
} as const;

function PropertiesPlaceholderScreen() {
  return (
    <ScreenPlaceholder
      testID="screen-properties"
      title="Mes biens"
      subtitle="Liste des biens suivis"
    />
  );
}

function ComparePlaceholderScreen() {
  return (
    <ScreenPlaceholder
      testID="screen-compare"
      title="Comparateur"
      subtitle="Comparaison côte à côte"
    />
  );
}

function VisitPlaceholderScreen() {
  return (
    <ScreenPlaceholder
      testID="screen-visit"
      title="Mode visite"
      subtitle="Checklist et notes terrain"
    />
  );
}

function ProfilePlaceholderScreen() {
  return (
    <ScreenPlaceholder
      testID="screen-profile"
      title="Profil"
      subtitle="Préférences et crédits IA"
    />
  );
}

const CustomFloatingTabBar = memo<BottomTabBarProps>(
  ({ state, navigation }) => {
    const insets = useSafeAreaInsets();
    const activeRoute = state.routes[state.index]?.name as
      | MainTabKey
      | undefined;
    const activeTab: MainTabKey = activeRoute ?? 'properties';

    const handleTabPress = useCallback(
      (tab: MainTabKey) => {
        const targetRoute = state.routes.find(route => route.name === tab);
        if (!targetRoute) {
          return;
        }
        const event = navigation.emit({
          type: 'tabPress',
          target: targetRoute.key,
          canPreventDefault: true,
        });
        if (!event.defaultPrevented && activeTab !== tab) {
          navigation.navigate(tab);
        }
      },
      [activeTab, navigation, state.routes],
    );

    const wrapperStyle = useMemo<ViewStyle[]>(
      () => [styles.tabBarWrapper, { bottom: Math.max(insets.bottom, 14) }],
      [insets.bottom],
    );

    return (
      <View pointerEvents="box-none" style={wrapperStyle}>
        <FloatingTabBar
          testID="main-floating-tab-bar"
          activeTab={activeTab}
          onTabPress={handleTabPress}
        />
      </View>
    );
  },
);

CustomFloatingTabBar.displayName = 'CustomFloatingTabBar';

export function MainTabNavigator() {
  const renderTabBar = useCallback(
    (props: BottomTabBarProps) => <CustomFloatingTabBar {...props} />,
    [],
  );

  return (
    <Tab.Navigator
      initialRouteName="properties"
      screenOptions={TAB_SCREEN_OPTIONS}
      tabBar={renderTabBar}
    >
      <Tab.Screen name="properties" component={PropertiesPlaceholderScreen} />
      <Tab.Screen name="compare" component={ComparePlaceholderScreen} />
      <Tab.Screen name="visit" component={VisitPlaceholderScreen} />
      <Tab.Screen name="profile" component={ProfilePlaceholderScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
});
