import React, { memo, useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  type ListRenderItemInfo,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import type { DoorStatusType } from '../../../components/ui/DoorStatus';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PropertyCard } from '../../../components/ui/PropertyCard';
import { REQUIRED_DOCUMENTS_COUNT } from '../../../store/slices/propertiesSlice';
import type { Property } from '../../../types/property';
import type { PropertySortOrder } from '../MainSortBar';

export interface MainPropertyListProps {
  /** Liste des biens filtrés et triés à afficher */
  properties: Property[];
  /** Ordre de tri actif */
  sortOrder: PropertySortOrder;
  /** Indique si un filtre d'étape est actif */
  isFiltered?: boolean;
  /** Callback au clic sur une carte de bien */
  onSelectProperty?: (propertyId: string) => void;
  /** Callback pour réinitialiser le filtre d'étape */
  onClearFilter?: () => void;
  /** Callback pour ajouter un bien depuis l'état vide */
  onAddProperty?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

const formatPrice = (price?: number): string => {
  if (typeof price !== 'number' || !Number.isFinite(price)) {
    return 'Prix non renseigné';
  }
  const rounded = Math.round(price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${rounded} €`;
};

const formatSubtitle = (property: Property): string => {
  const parts: string[] = [];
  if (typeof property.rooms === 'number') {
    parts.push(`${property.rooms} ${property.rooms > 1 ? 'pièces' : 'pièce'}`);
  }
  if (typeof property.surface === 'number') {
    parts.push(`${property.surface} m²`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Bien suivi';
};

const mapDoorStatus = (status: Property['status']): DoorStatusType => {
  if (status === 'visited' || status === 'negotiating') {
    return status;
  }
  return 'to_visit';
};

const ItemSeparator = () => <View style={styles.separator} />;

/**
 * Liste des biens de l'écran principal (PropertyCard + EmptyState).
 */
export const MainPropertyList = memo<MainPropertyListProps>(
  ({
    properties,
    sortOrder,
    isFiltered = false,
    onSelectProperty,
    onClearFilter,
    onAddProperty,
    style,
    testID = 'main-property-list',
  }) => {
    const renderItem = useCallback(
      ({ item, index }: ListRenderItemInfo<Property>) => {
        const address = item.city ? `${item.title}, ${item.city}` : item.title;

        return (
          <PropertyCard
            testID={`${testID}-card-${item.id}`}
            address={address}
            subtitle={formatSubtitle(item)}
            price={formatPrice(item.price)}
            status={mapDoorStatus(item.status)}
            rank={sortOrder === 'rank' ? index + 1 : undefined}
            imageUri={item.photos[0]}
            documentsReceived={item.documents.length}
            documentsTotal={REQUIRED_DOCUMENTS_COUNT}
            onPress={
              onSelectProperty ? () => onSelectProperty(item.id) : undefined
            }
          />
        );
      },
      [onSelectProperty, sortOrder, testID],
    );

    const keyExtractor = useCallback((item: Property) => item.id, []);

    const renderEmpty = useCallback(() => {
      if (isFiltered) {
        return (
          <EmptyState
            testID={`${testID}-empty-filtered`}
            title="Aucun bien à cette étape"
            description="Aucun bien suivi ne correspond à ce filtre pour le moment."
            actionLabel="Tout afficher"
            onActionPress={onClearFilter}
          />
        );
      }

      return (
        <EmptyState testID={`${testID}-empty`} onActionPress={onAddProperty} />
      );
    }, [isFiltered, onAddProperty, onClearFilter, testID]);

    return (
      <FlatList
        testID={testID}
        data={properties}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[styles.listContent, style]}
        showsVerticalScrollIndicator={false}
      />
    );
  },
);

MainPropertyList.displayName = 'MainPropertyList';

const styles = StyleSheet.create({
  listContent: {
    paddingTop: 4,
    paddingBottom: 140,
  },
  separator: {
    height: 16,
  },
});
