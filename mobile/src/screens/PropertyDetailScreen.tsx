import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { useDocumentImport } from '../hooks/useDocumentImport';
import { RootStackParamList } from '../navigation/types';
import { StatusPill } from '../components/StatusPill';
import { BudgetBadge } from '../components/BudgetBadge';
import { DetailTab, DetailTabs } from '../components/DetailTabs';
import { MapPlaceholder } from '../components/MapPlaceholder';
import { AmenityGrid } from '../components/AmenityGrid';
import { DocumentCategorySection } from '../components/DocumentCategorySection';
import { AdBanner } from '../components/AdBanner';
import { DocumentCategory } from '../types/property';
import { formatPrice, formatPricePerM2 } from '../utils/format';
import { groupDocumentsByCategory } from '../utils/documents';

type Props = NativeStackScreenProps<RootStackParamList, 'PropertyDetail'>;

export function PropertyDetailScreen({ route }: Props) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { propertyId } = route.params;
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const property = useAppStore(s =>
    s.properties.find(p => p.id === propertyId),
  );
  const budget = useAppStore(s => s.budget);
  const adsRemoved = useAppStore(s => s.adsRemoved);
  const { requestImport } = useDocumentImport(propertyId);

  const [tab, setTab] = useState<DetailTab>('documents');

  if (!property) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.missing}>Bien introuvable.</Text>
      </SafeAreaView>
    );
  }

  const grouped = groupDocumentsByCategory(property.documents);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Text style={styles.heroGlyph}>⌂</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeLabel}>
              {Math.max(property.photos.length, 1)} photo(s)
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.address}>{property.address}</Text>
            <StatusPill status={property.status} />
          </View>
          <Text style={styles.sub}>
            {property.kind === 'apartment' ? 'Appartement' : 'Maison'} ·{' '}
            {property.rooms} pièces · {property.surface} m²
            {property.floor ? ` · ${property.floor}e étage` : ''}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {formatPrice(property.price, property.transaction)}
            </Text>
            {property.transaction === 'buy' && (
              <Text style={styles.priceSub}>
                soit{' '}
                {formatPricePerM2(
                  property.price,
                  property.surface,
                ).toLocaleString('fr-FR')}{' '}
                €/m²
              </Text>
            )}
          </View>
          <BudgetBadge
            price={property.price}
            budget={budget}
            transaction={property.transaction}
          />

          <Pressable
            style={styles.visitButton}
            onPress={() =>
              navigation.navigate('Visit', { propertyId: property.id })
            }
          >
            <Text style={styles.visitButtonLabel}>
              {property.status === 'to_visit'
                ? 'Commencer la visite'
                : 'Reprendre la visite'}
            </Text>
          </Pressable>

          <DetailTabs active={tab} onChange={setTab} />

          {tab === 'summary' && (
            <View style={styles.tabContent}>
              <View>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionLabel}>Localisation</Text>
                  <Text style={styles.mapCredit}>OpenStreetMap · gratuit</Text>
                </View>
                <MapPlaceholder />
              </View>

              <View>
                <Text style={styles.sectionLabel}>Commodités à proximité</Text>
                <AmenityGrid amenities={property.amenities} />
              </View>
            </View>
          )}

          {tab === 'documents' && (
            <View style={styles.tabContent}>
              {(Object.keys(grouped) as DocumentCategory[]).map(category => (
                <DocumentCategorySection
                  key={category}
                  category={category}
                  documents={grouped[category]}
                  onImport={requestImport}
                />
              ))}
            </View>
          )}

          {!adsRemoved && (
            <View style={styles.adGap}>
              <AdBanner
                onPress={() =>
                  navigation.navigate('Tabs', { screen: 'Purchases' })
                }
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    missing: {
      padding: spacing.xl,
      fontFamily: fonts.regular,
      color: colors.inkMuted,
    },
    scroll: { paddingBottom: spacing.xxl },
    hero: {
      height: 210,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroGlyph: { fontSize: 40, color: colors.inkMuted },
    backButton: {
      position: 'absolute',
      top: spacing.lg,
      left: spacing.xl,
      width: 36,
      height: 36,
      borderRadius: radius.circle,
      backgroundColor: 'rgba(255,255,255,0.92)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    backGlyph: { fontSize: 20, color: colors.ink, marginTop: -2 },
    heroBadge: {
      position: 'absolute',
      bottom: 12,
      right: 14,
      backgroundColor: 'rgba(20,24,31,0.65)',
      paddingVertical: 3,
      paddingHorizontal: 9,
      borderRadius: 10,
    },
    heroBadgeLabel: { color: colors.white, fontSize: 10.5 },
    body: { padding: spacing.xl, gap: 4 },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 10,
    },
    address: {
      flex: 1,
      fontFamily: fonts.displayExtraBold,
      fontSize: 19,
      color: colors.ink,
      lineHeight: 24,
    },
    sub: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.inkMuted,
      marginTop: 2,
    },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 8,
      marginTop: 8,
      marginBottom: 6,
    },
    price: { fontFamily: fonts.mono, fontSize: 22, color: colors.ink },
    priceSub: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.inkMuted,
    },
    visitButton: {
      marginTop: spacing.md,
      padding: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.accent,
      alignItems: 'center',
    },
    visitButtonLabel: {
      fontFamily: fonts.semibold,
      fontSize: 13,
      color: colors.accent,
    },
    tabContent: { paddingTop: spacing.lg, gap: spacing.xl },
    adGap: { marginTop: spacing.xl },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: spacing.sm,
    },
    sectionLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.inkMuted,
    },
    mapCredit: {
      fontFamily: fonts.regular,
      fontSize: 10,
      color: colors.inkMuted,
    },
  });
