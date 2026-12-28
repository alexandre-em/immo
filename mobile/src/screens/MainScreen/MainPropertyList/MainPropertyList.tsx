import React, { memo, useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  type ListRenderItemInfo,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Button } from '../../../components/ui/Button';
import type { DoorStatusType } from '../../../components/ui/DoorStatus';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PropertyCard } from '../../../components/ui/PropertyCard';
import { REQUIRED_DOCUMENTS_COUNT } from '../../../store/slices/propertiesSlice';
import type { Property } from '../../../types/property';

export interface MainPropertyListProps {
  /** Liste des biens à afficher */
  properties: Property[];
  /** Indique s'il existe davantage de biens au-delà du top affiché */
  /** Indique si un filtre d'etape est actif */
  isFiltered?: boolean;
  hasMore?: boolean;
  /** Callback au clic sur "Voir plus" */
  onSeeMorePress?: () => void;
  /** Callback au clic sur une carte de bien */
  onSelectProperty?: (propertyId: string) => void;
  /** En-tête scrollable affiché au-dessus de la liste */
  listHeader?: React.ReactElement;
  /** Callback pour reinitialiser le filtre actif */
  onClearFilter?: () => void;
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
 * Liste des biens de l'écran principal (PropertyCard + bouton Voir plus + EmptyState).
 */
export const MainPropertyList = memo<MainPropertyListProps>(
  ({
    properties,
    isFiltered = false,
    hasMore = false,
    listHeader,
    onSeeMorePress,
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
            rank={index + 1}
            imageUri={item.photos[0]}
            documentsReceived={item.documents.length}
            documentsTotal={REQUIRED_DOCUMENTS_COUNT}
            onPress={
              onSelectProperty ? () => onSelectProperty(item.id) : undefined
            }
          />
        );
      },
      [onSelectProperty, testID],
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

    const renderFooter = useCallback(() => {
      if (!hasMore) {
        return null;
      }
      return (
        <Button
          testID={`${testID}-see-more`}
          title="Voir plus"
          variant="secondary"
          block
          onPress={onSeeMorePress}
          style={styles.seeMoreButton}
        />
      );
    }, [hasMore, onSeeMorePress, testID]);

    return (
      <FlatList
        testID={testID}
        data={properties}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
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
    paddingBottom: 170,
  },
  separator: {
    height: 16,
  },
  seeMoreButton: {
    marginTop: 16,
  },
});
