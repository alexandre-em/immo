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
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectAllProperties } from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

const formatPrice = (price?: number): string =>
  typeof price === 'number' ? `${price.toLocaleString('fr-FR')} €` : 'Prix N/A';

const formatPricePerSqm = (price?: number, surface?: number): string =>
  typeof price === 'number' && typeof surface === 'number' && surface > 0
    ? `${Math.round(price / surface).toLocaleString('fr-FR')} €/m²`
    : '—';

export type CompareScreenProps = Partial<MainTabScreenProps<'compare'>>;

/**
 * Écran "Comparateur" (couche 1 : shell, en-tête et comparaison côte à côte de base).
 */
export const CompareScreen = memo<CompareScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const properties = useAppSelector(selectAllProperties);

  const trackedProperties = useMemo(
    () => properties.filter(p => p.status !== 'abandoned'),
    [properties],
  );
  const comparedPair = useMemo(
    () => trackedProperties.slice(0, 2),
    [trackedProperties],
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
  const valueStyle = useMemo<TextStyle[]>(
    () => [styles.metricValue, { color: colors.ardoise }],
    [colors.ardoise],
  );
  const metaStyle = useMemo<TextStyle[]>(
    () => [styles.metaText, { color: colors.muted }],
    [colors.muted],
  );

  const handleAddProperty = useCallback(() => {
    navigation?.navigate('AddProperty');
  }, [navigation]);

  return (
    <SafeAreaView
      testID="screen-compare"
      edges={['top']}
      style={containerStyle}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          testID="compare-header"
          title="Comparateur"
          subtitle="Comparaison côte à côte"
          rightAction={<Tag label={`${trackedProperties.length} biens`} />}
          style={styles.header}
        />

        {comparedPair.length < 2 ? (
          <View testID="compare-empty-card" style={cardStyle}>
            <Text style={titleStyle}>Ajoutez au moins 2 biens</Text>
            <Text style={metaStyle}>
              Le comparateur confronte le prix au m², la surface, le DPE et les
              données DVF de vos biens suivis.
            </Text>
            <Button
              testID="compare-add-button"
              title="Ajouter un bien"
              variant="accent"
              size="md"
              block
              onPress={handleAddProperty}
              style={styles.actionButton}
            />
          </View>
        ) : (
          <View testID="compare-pair-grid" style={styles.pairRow}>
            {comparedPair.map((property, index) => (
              <View
                key={property.id}
                testID={`compare-card-${index}`}
                style={[cardStyle, styles.pairCard]}
              >
                <Text numberOfLines={2} style={titleStyle}>
                  {property.title}
                </Text>
                <Text style={valueStyle}>{formatPrice(property.price)}</Text>
                <Text style={metaStyle}>
                  {formatPricePerSqm(property.price, property.surface)}
                </Text>
                <Text style={metaStyle}>
                  {[
                    property.surface ? `${property.surface} m²` : null,
                    property.rooms ? `${property.rooms} p.` : null,
                    property.dpe ? `DPE ${property.dpe}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Détails à compléter'}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
});

CompareScreen.displayName = 'CompareScreen';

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
  pairRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  pairCard: {
    flex: 1,
    marginTop: 0,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.body,
    fontWeight: '700',
  },
  metricValue: {
    fontFamily: fonts.mono,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    marginTop: 6,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    lineHeight: 18,
    marginTop: 4,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
