import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';
import { TabNavigator } from './TabNavigator';
import { AddPropertyScreen } from '../screens/AddPropertyScreen';
import { VisitScreen } from '../screens/VisitScreen';
import { PropertyDetailScreen } from '../screens/PropertyDetailScreen';
import { PurchasesScreen } from '../screens/PurchasesScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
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
