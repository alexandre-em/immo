import { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Properties: undefined;
  Compare: undefined;
  Purchases: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  AddProperty: undefined;
  Visit: { propertyId: string };
  PropertyDetail: { propertyId: string };
};
