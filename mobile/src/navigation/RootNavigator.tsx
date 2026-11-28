import React, { useMemo } from 'react';
import {
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AddPropertyScreen } from '../screens/AddPropertyScreen';
import { AllPropertiesScreen } from '../screens/AllPropertiesScreen';
import { NegotiationScreen } from '../screens/NegotiationScreen';
import { PropertyDetailScreen } from '../screens/PropertyDetailScreen';
import { PurchaseScreen } from '../screens/PurchaseScreen';
import { useTheme } from '../theme/ThemeProvider';
import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const STACK_SCREEN_OPTIONS = {
  headerShown: false,
} as const;

const ADD_PROPERTY_SCREEN_OPTIONS = {
  presentation: 'modal',
} as const;

export function RootNavigator() {
  const { isDark, colors } = useTheme();

  const navigationTheme = useMemo<NavigationTheme>(
    () => ({
      ...DefaultTheme,
      dark: isDark,
      colors: {
        ...DefaultTheme.colors,
        primary: colors.persienne,
        background: colors.crepi,
        card: colors.papier,
        text: colors.ardoise,
        border: colors.trait,
        notification: colors.safran,
      },
    }),
    [colors, isDark],
  );

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={STACK_SCREEN_OPTIONS}
      >
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen
          name="AddProperty"
          component={AddPropertyScreen}
          options={ADD_PROPERTY_SCREEN_OPTIONS}
        />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
        <Stack.Screen name="Negotiation" component={NegotiationScreen} />
        <Stack.Screen name="Purchase" component={PurchaseScreen} />
        <Stack.Screen name="AllProperties" component={AllPropertiesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
