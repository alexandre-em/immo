import React from 'react';
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavDefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';
import { TabNavigator } from './TabNavigator';
import { AddPropertyScreen } from '../screens/AddPropertyScreen';
import { VisitScreen } from '../screens/VisitScreen';
import { PropertyDetailScreen } from '../screens/PropertyDetailScreen';
import { PurchasesScreen } from '../screens/PurchasesScreen';
import { useResolvedTheme, useThemeColors } from '../theme/useThemeColors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const theme = useResolvedTheme();
  const colors = useThemeColors();

  const navTheme =
    theme === 'dark'
      ? {
          ...NavDarkTheme,
          colors: {
            ...NavDarkTheme.colors,
            background: colors.bg,
            card: colors.surface,
            border: colors.line,
            primary: colors.accent,
            text: colors.ink,
          },
        }
      : {
          ...NavDefaultTheme,
          colors: {
            ...NavDefaultTheme.colors,
            background: colors.bg,
            card: colors.surface,
            border: colors.line,
            primary: colors.accent,
            text: colors.ink,
          },
        };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={TabNavigator} />
        <Stack.Screen name="AddProperty" component={AddPropertyScreen} />
        <Stack.Screen name="Visit" component={VisitScreen} />
        <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
        <Stack.Screen name="Purchases" component={PurchasesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
