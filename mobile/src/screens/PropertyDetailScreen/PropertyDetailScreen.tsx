import React, { memo, useCallback, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/ui/Button';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectPropertyById } from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import type { PropertyStatus } from '../../types/property';

const STATUS_LABELS: Record<PropertyStatus, string> = {
  to_visit: 'À visiter',
  visited: 'Visité',
  negotiating: 'En négo',
  abandoned: 'Abandonné',
};

const formatPrice = (price?: number): string =>
  typeof price === 'number'
    ? `${price.toLocaleString('fr-FR')} €`
    : 'Prix non renseigné';

export type PropertyDetailScreenProps = Partial<
  RootStackScreenProps<'PropertyDetail'>
>;

/**
 * Écran "Fiche du bien" (couche 1 : shell, en-tête et résumé du bien).
 */
export const PropertyDetailScreen = memo<PropertyDetailScreenProps>(
  ({ navigation, route }) => {
    const colors = useThemeColors();
    const propertyId = route?.params?.propertyId;
    const property = useAppSelector(state =>
      propertyId ? selectPropertyById(state, propertyId) : undefined,
    );

    const containerStyle = useMemo<ViewStyle[]>(
      () => [styles.safeArea, { backgroundColor: colors.crepi }],
      [colors.crepi],
    );
    const cardStyle = useMemo<ViewStyle[]>(
      () => [
        styles.card,
        { backgroundColor: colors.papier, borderColor: colors.trait },
      ],
      [colors.papier, colors.trait],
    );
    const titleStyle = useMemo<TextStyle[]>(
      () => [styles.sectionTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const priceStyle = useMemo<TextStyle[]>(
      () => [styles.priceValue, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const metaStyle = useMemo<TextStyle[]>(
      () => [styles.metaText, { color: colors.muted }],
      [colors.muted],
    );

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    const handleOpenNegotiation = useCallback(() => {
      if (propertyId) {
        navigation?.navigate('Negotiation', { propertyId });
      }
    }, [navigation, propertyId]);

    const metricsLine = [
      property?.surface ? `${property.surface} m²` : null,
      property?.rooms ? `${property.rooms} pièces` : null,
      property?.dpe ? `DPE ${property.dpe}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <SafeAreaView
        testID="screen-property-detail"
        edges={['top']}
        style={containerStyle}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            testID="property-detail-header"
            title={property?.title ?? 'Fiche du bien'}
            subtitle={property?.city ?? 'Résumé, documents et analyse'}
            onBack={handleBack}
            rightAction={
              <Tag label={STATUS_LABELS[property?.status ?? 'to_visit']} />
            }
            style={styles.header}
          />

          <View testID="property-detail-summary-card" style={cardStyle}>
            <Text style={metaStyle}>Prix demandé</Text>
            <Text testID="property-detail-price" style={priceStyle}>
              {formatPrice(property?.price)}
            </Text>
            <Text testID="property-detail-metrics" style={metaStyle}>
              {metricsLine || 'Surface et pièces à compléter'}
            </Text>
          </View>

          <View testID="property-detail-actions-card" style={cardStyle}>
            <Text style={titleStyle}>Visite, documents & négociation</Text>
            <Text style={metaStyle}>
              {property
                ? `${property.photos.length} photo(s) · ${property.documents.length} document(s)`
                : 'Aucune donnée locale chargée pour ce bien.'}
            </Text>
            <Button
              testID="property-detail-negotiation-button"
              title="Ouvrir la négociation"
              variant="secondary"
              size="md"
              block
              disabled={!propertyId}
              onPress={handleOpenNegotiation}
              style={styles.actionButton}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  },
);

PropertyDetailScreen.displayName = 'PropertyDetailScreen';

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  header: { paddingHorizontal: 0 },
  card: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    ...doorArc.card,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
  },
  priceValue: {
    fontFamily: fonts.mono,
    fontSize: fontSize.screenTitle,
    fontWeight: '700',
    marginTop: 4,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    marginTop: 6,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
