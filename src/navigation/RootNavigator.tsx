import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {RootStackParamList} from './types';
import {TabNavigator} from './TabNavigator';
import {AjouterBienScreen} from '../screens/AjouterBienScreen';
import {VisiteScreen} from '../screens/VisiteScreen';
import {FicheBienScreen} from '../screens/FicheBienScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Tabs" component={TabNavigator} />
        <Stack.Screen name="Ajouter" component={AjouterBienScreen} />
        <Stack.Screen name="Visite" component={VisiteScreen} />
        <Stack.Screen name="Fiche" component={FicheBienScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
