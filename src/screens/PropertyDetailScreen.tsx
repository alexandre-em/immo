import React, {useState} from 'react';
import {Alert, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackNavigationProp, NativeStackScreenProps} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import {pick} from '@react-native-documents/picker';

import {colors, fonts, radius, spacing} from '../theme/tokens';
import {useAppStore} from '../store/useAppStore';
import {RootStackParamList} from '../navigation/types';
import {StatusPill} from '../components/StatusPill';
import {BudgetBadge} from '../components/BudgetBadge';
import {DocumentCategory, DocumentItem} from '../types/property';

type Props = NativeStackScreenProps<RootStackParamList, 'PropertyDetail'>;

// Display labels stay French — the app's audience is French speakers.
const CATEGORY_LABEL: Record<DocumentCategory, string> = {
  condo: 'Copropriété',
  tax: 'Fiscal',
  energy: 'Énergie',
};

const AMENITY_LABEL: Record<string, string> = {
  shop: 'Commerces',
  school: 'École',
  townhall: 'Mairie',
  gym: 'Salle de sport',
  transit: 'Transport',
};

type Tab = 'summary' | 'documents';

export function PropertyDetailScreen({route}: Props) {
  const {propertyId} = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const property = useAppStore(s => s.properties.find(p => p.id === propertyId));
  const budget = useAppStore(s => s.budget);
  const isPremium = useAppStore(s => s.isPremium);
  const importDocument = useAppStore(s => s.importDocument);

  const [tab, setTab] = useState<Tab>('documents');

  if (!property) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.missing}>Bien introuvable.</Text>
      </SafeAreaView>
    );
  }

  const grouped = property.documents.reduce<Record<DocumentCategory, DocumentItem[]>>(
    (acc, doc) => {
      acc[doc.category] = acc[doc.category] ? [...acc[doc.category], doc] : [doc];
      return acc;
    },
    {} as Record<DocumentCategory, DocumentItem[]>,
  );

  const handleImport = async (documentId: string) => {
    if (!isPremium) {
      Alert.alert(
        'Fonctionnalité Premium',
        "L'import de documents directement dans l'app est réservé à Premium.",
      );
      return;
    }
    try {
      const [result] = await pick({type: ['application/pdf', 'image/*']});
      if (result?.uri) {
        importDocument(property.id, documentId, result.uri);
      }
    } catch (err: any) {
      if (err?.code !== 'OPERATION_CANCELED' && err?.code !== 'DOCUMENT_PICKER_CANCELED') {
        Alert.alert('Erreur', "Impossible d'importer ce document.");
      }
    }
  };

  const priceLabel =
    property.transaction === 'buy'
      ? `${property.price.toLocaleString('fr-FR')} €`
      : `${property.price.toLocaleString('fr-FR')} €/mois`;
  const pricePerM2 = Math.round(property.price / property.surface);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Text style={styles.heroGlyph}>⌂</Text>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeLabel}>{Math.max(property.photos.length, 1)} photo(s)</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.address}>{property.address}</Text>
            <StatusPill status={property.status} />
          </View>
          <Text style={styles.sub}>
            {property.kind === 'apartment' ? 'Appartement' : 'Maison'} · {property.rooms} pièces ·{' '}
            {property.surface} m²{property.floor ? ` · ${property.floor}e étage` : ''}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{priceLabel}</Text>
            <Text style={styles.priceSub}>
              {property.transaction === 'buy' ? `soit ${pricePerM2.toLocaleString('fr-FR')} €/m²` : ''}
            </Text>
          </View>
          <BudgetBadge price={property.price} budget={budget} transaction={property.transaction} />

          <View style={styles.tabs}>
            <Pressable onPress={() => setTab('summary')}>
              <Text style={[styles.tabLabel, tab === 'summary' && styles.tabLabelActive]}>Résumé</Text>
            </Pressable>
            <Pressable onPress={() => setTab('documents')}>
              <Text style={[styles.tabLabel, tab === 'documents' && styles.tabLabelActive]}>Documents</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert('Bientôt disponible', "L'analyse IA et l'aide à la négociation arrivent en v2.")
              }
              style={styles.tabDisabledRow}>
              <Text style={styles.tabLabelDisabled}>Négociation</Text>
              <View style={styles.v2Badge}>
                <Text style={styles.v2BadgeLabel}>v2</Text>
              </View>
            </Pressable>
          </View>

          {tab === 'summary' && (
            <View style={styles.tabContent}>
              <View>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionLabel}>Localisation</Text>
                  <Text style={styles.mapCredit}>OpenStreetMap · gratuit</Text>
                </View>
                <View style={styles.mapPlaceholder}>
                  <View style={[styles.pin, {left: '48%', top: '42%'}]} />
                  <Text style={styles.mapNote}>Carte à intégrer (v1.1 · TODO: provider OSM gratuit)</Text>
                </View>
              </View>

              <View>
                <Text style={styles.sectionLabel}>Commodités à proximité</Text>
                <View style={styles.amenityGrid}>
                  {property.amenities.length === 0 && (
                    <Text style={styles.emptyNote}>Aucune commodité renseignée pour ce bien.</Text>
                  )}
                  {property.amenities.map(a => (
                    <View key={a.type + a.label} style={styles.amenityCard}>
                      <Text style={styles.amenityLabel}>{AMENITY_LABEL[a.type] ?? a.label}</Text>
                      <Text style={styles.amenitySub}>{a.walkMinutes} min à pied</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {tab === 'documents' && (
            <View style={styles.tabContent}>
              <View style={styles.premiumBanner}>
                <Text style={styles.premiumBannerText}>
                  {isPremium
                    ? 'Import de documents activé'
                    : "Importez vos documents depuis l'app, plus besoin de mail"}
                </Text>
                {!isPremium && (
                  <View style={styles.premiumChip}>
                    <Text style={styles.premiumChipLabel}>Premium</Text>
                  </View>
                )}
              </View>

              {(Object.keys(grouped) as DocumentCategory[]).map(category => {
                const docs = grouped[category];
                const received = docs.filter(d => d.status === 'received').length;
                return (
                  <View key={category}>
                    <View style={styles.sectionHeaderRow}>
                      <Text style={styles.sectionLabel}>{CATEGORY_LABEL[category]}</Text>
                      <Text style={styles.countLabel}>
                        {received} / {docs.length}
                      </Text>
                    </View>
                    <View style={styles.docList}>
                      {docs.map((doc, i) => (
                        <View
                          key={doc.id}
                          style={[styles.docRow, i < docs.length - 1 && styles.docRowBorder]}>
                          <View
                            style={[
                              styles.docStatusBox,
                              doc.status === 'received' && styles.docStatusBoxDone,
                              doc.status === 'requested' && styles.docStatusBoxPending,
                            ]}>
                            {doc.status === 'received' && <Text style={styles.docCheck}>✓</Text>}
                          </View>
                          <Text
                            style={[
                              styles.docLabel,
                              doc.status !== 'received' && styles.docLabelMuted,
                            ]}
                            numberOfLines={1}>
                            {doc.label}
                          </Text>
                          {doc.status === 'received' ? (
                            <Text style={styles.docStatusText}>reçu</Text>
                          ) : (
                            <Pressable onPress={() => handleImport(doc.id)} style={styles.importButton}>
                              <Text style={styles.importLabel}>Importer</Text>
                            </Pressable>
                          )}
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  missing: {padding: spacing.xl, fontFamily: fonts.regular, color: colors.inkMuted},
  scroll: {paddingBottom: spacing.xxl},
  hero: {
    height: 210,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGlyph: {fontSize: 40, color: colors.inkMuted},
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
  backGlyph: {fontSize: 20, color: colors.ink, marginTop: -2},
  heroBadge: {
    position: 'absolute',
    bottom: 12,
    right: 14,
    backgroundColor: 'rgba(20,24,31,0.65)',
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 10,
  },
  heroBadgeLabel: {color: colors.white, fontSize: 10.5},
  body: {padding: spacing.xl, gap: 4},
  titleRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10},
  address: {flex: 1, fontFamily: fonts.displayExtraBold, fontSize: 19, color: colors.ink, lineHeight: 24},
  sub: {fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted, marginTop: 2},
  priceRow: {flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 8, marginBottom: 6},
  price: {fontFamily: fonts.mono, fontSize: 22, color: colors.ink},
  priceSub: {fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted},
  tabs: {
    flexDirection: 'row',
    gap: spacing.xl - 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginTop: spacing.lg,
    paddingBottom: 0,
  },
  tabLabel: {fontSize: 13, color: colors.inkMuted, paddingBottom: 11, fontFamily: fonts.medium},
  tabLabelActive: {
    color: colors.accentStrong,
    fontFamily: fonts.semibold,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
  },
  tabDisabledRow: {flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 'auto', paddingBottom: 11},
  tabLabelDisabled: {fontSize: 13, color: colors.inkMuted, fontFamily: fonts.medium},
  v2Badge: {backgroundColor: colors.surface2, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 6},
  v2BadgeLabel: {fontSize: 9.5, fontFamily: fonts.semibold, color: colors.inkMuted},
  tabContent: {paddingTop: spacing.lg, gap: spacing.xl},
  sectionHeaderRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: spacing.sm},
  sectionLabel: {fontFamily: fonts.semibold, fontSize: 12, color: colors.inkMuted},
  countLabel: {fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted},
  mapCredit: {fontFamily: fonts.regular, fontSize: 10, color: colors.inkMuted},
  mapPlaceholder: {
    height: 150,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#E7EBE4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pin: {position: 'absolute', width: 12, height: 12, borderRadius: 6, backgroundColor: colors.accent, borderWidth: 2, borderColor: colors.white},
  mapNote: {fontFamily: fonts.regular, fontSize: 10.5, color: colors.inkMuted, paddingHorizontal: spacing.lg, textAlign: 'center'},
  amenityGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  emptyNote: {fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted},
  amenityCard: {
    width: '48%',
    padding: 11,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg - 1,
    backgroundColor: colors.surface,
  },
  amenityLabel: {fontFamily: fonts.semibold, fontSize: 12.5, color: colors.ink},
  amenitySub: {fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted, marginTop: 1},
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.md + 2,
    borderRadius: radius.lg,
    backgroundColor: colors.premiumSoft,
  },
  premiumBannerText: {flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.premium, lineHeight: 17},
  premiumChip: {backgroundColor: colors.premium, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8},
  premiumChipLabel: {color: colors.white, fontFamily: fonts.semibold, fontSize: 10},
  docList: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  docRow: {flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12},
  docRowBorder: {borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line},
  docStatusBox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docStatusBoxDone: {backgroundColor: colors.good, borderColor: colors.good},
  docStatusBoxPending: {backgroundColor: colors.warnSoft, borderColor: colors.warn},
  docCheck: {color: colors.white, fontSize: 11, fontFamily: fonts.semibold},
  docLabel: {flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.ink},
  docLabelMuted: {color: colors.inkMuted},
  docStatusText: {fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted},
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: colors.premiumSoft,
  },
  importLabel: {color: colors.premium, fontFamily: fonts.semibold, fontSize: 10.5},
});
