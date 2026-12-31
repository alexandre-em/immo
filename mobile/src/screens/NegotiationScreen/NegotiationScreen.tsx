import React, {
  useContext,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  SafeAreaInsetsContext,
  SafeAreaView,
} from 'react-native-safe-area-context';
import { AdBannerSlot } from '../../components/ui/AdBannerSlot';
import { FLOATING_TAB_BAR_CLEARANCE } from '../../components/ui/FloatingTabBar';

import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  debitCreditsThunk,
  selectCreditsBalance,
  selectIsCreditsRequestPending,
} from '../../store/slices/creditsSlice';
import {
  fetchDvfMarketThunk,
  selectDvfMarketSummary,
} from '../../store/slices/marketSlice';
import { selectPropertyById } from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

const DISCOUNT_PRESETS = [5, 8, 10] as const;

const formatPrice = (price?: number): string =>
  typeof price === 'number'
    ? `${Math.round(price).toLocaleString('fr-FR')} €`
    : 'Prix non renseigné';

export type NegotiationScreenProps = Partial<
  RootStackScreenProps<'Negotiation'>
>;

/**
 * Écran "Négociation" (couche 2 : simulateur d'offre et arguments issus du dossier).
 */
export const NegotiationScreen = memo<NegotiationScreenProps>(
  ({ navigation, route }) => {
    const colors = useThemeColors();
    const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
    const dispatch = useAppDispatch();
    const propertyId = route?.params?.propertyId;
    const property = useAppSelector(state =>
      propertyId ? selectPropertyById(state, propertyId) : undefined,
    );
    const dvfSummary = useAppSelector(state =>
      selectDvfMarketSummary(
        state,
        property?.latitude,
        property?.longitude,
        property?.kind,
      ),
    );

    useEffect(() => {
      if (
        typeof property?.latitude === 'number' &&
        typeof property?.longitude === 'number'
      ) {
        dispatch(
          fetchDvfMarketThunk({
            latitude: property.latitude,
            longitude: property.longitude,
            kind: property.kind,
          }),
        );
      }
    }, [dispatch, property?.kind, property?.latitude, property?.longitude]);
    const creditsBalance = useAppSelector(selectCreditsBalance);
    const isDebitingCredit = useAppSelector(state =>
      selectIsCreditsRequestPending(state, 'debit'),
    );
    const [discountPercent, setDiscountPercent] = useState<number>(8);
    const [isAiUnlocked, setIsAiUnlocked] = useState(false);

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
    const offerStyle = useMemo<TextStyle[]>(
      () => [styles.priceValue, { color: colors.persienne }],
      [colors.persienne],
    );
    const metaStyle = useMemo<TextStyle[]>(
      () => [styles.metaText, { color: colors.muted }],
      [colors.muted],
    );
    const bulletStyle = useMemo<TextStyle[]>(
      () => [styles.bulletText, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    const handleUnlockAiAnalysis = useCallback(async () => {
      if (creditsBalance < 1) {
        navigation?.navigate('Purchase');
        return;
      }
      const result = await dispatch(
        debitCreditsThunk({
          amount: 1,
          referenceId: `ai_negotiation:${propertyId ?? 'default'}`,
        }),
      );
      if (debitCreditsThunk.fulfilled.match(result)) {
        setIsAiUnlocked(true);
      }
    }, [creditsBalance, dispatch, navigation, propertyId]);

    const askingPrice = property?.price;
    const propertyPricePerSqm =
      typeof askingPrice === 'number' &&
      typeof property?.surface === 'number' &&
      property.surface > 0
        ? Math.round(askingPrice / property.surface)
        : undefined;
    const dvfDeltaPercent =
      typeof propertyPricePerSqm === 'number' && dvfSummary
        ? Math.round(
            ((propertyPricePerSqm - dvfSummary.medianPricePerSqm) /
              dvfSummary.medianPricePerSqm) *
              100,
          )
        : undefined;
    const targetOffer =
      typeof askingPrice === 'number'
        ? Math.round(askingPrice * (1 - discountPercent / 100))
        : undefined;
    const savings =
      typeof askingPrice === 'number' && typeof targetOffer === 'number'
        ? askingPrice - targetOffer
        : undefined;

    const negotiationArguments = useMemo(() => {
      const items: string[] = [];
      if (
        typeof dvfDeltaPercent === 'number' &&
        dvfDeltaPercent > 0 &&
        dvfSummary
      ) {
        items.push(
          `Prix au m² +${dvfDeltaPercent} % au-dessus de la médiane DVF (${dvfSummary.medianPricePerSqm.toLocaleString(
            'fr-FR',
          )} €/m²).`,
        );
      }
      if (
        property?.dpe === 'E' ||
        property?.dpe === 'F' ||
        property?.dpe === 'G'
      ) {
        items.push(
          `DPE ${property.dpe} : provisionner les travaux de performance énergétique.`,
        );
      }
      if (property && property.documents.length < 3) {
        items.push(
          `Dossier incomplet (${property.documents.length} document(s)) : demander les pièces manquantes avant engagement.`,
        );
      }
      if (property && property.tags.length > 0) {
        items.push(
          `Points relevés en visite : ${property.tags.slice(0, 3).join(', ')}.`,
        );
      }
      if (items.length === 0) {
        items.push(
          'Comparer le prix au m² avec les transactions DVF récentes du secteur.',
          'Vérifier les travaux votés ou à venir en assemblée générale.',
        );
      }
      return items;
    }, [dvfDeltaPercent, dvfSummary, property]);

    return (
      <SafeAreaView
        testID="screen-negotiation"
        edges={['top']}
        style={containerStyle}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: FLOATING_TAB_BAR_CLEARANCE + bottomInset },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            testID="negotiation-header"
            title="Négociation"
            subtitle={property?.title ?? 'Estimation et arguments IA'}
            onBack={handleBack}
            rightAction={<Tag label="IA" />}
            style={styles.header}
          />
          <AdBannerSlot />

          <View testID="negotiation-price-card" style={cardStyle}>
            <Text style={metaStyle}>Prix affiché</Text>
            <Text testID="negotiation-asking-price" style={priceStyle}>
              {formatPrice(askingPrice)}
            </Text>
            {dvfSummary ? (
              <Text testID="negotiation-dvf-benchmark" style={metaStyle}>
                {`Médiane DVF : ${dvfSummary.medianPricePerSqm.toLocaleString(
                  'fr-FR',
                )} €/m²${
                  typeof dvfDeltaPercent === 'number'
                    ? ` (écart ${
                        dvfDeltaPercent > 0 ? '+' : ''
                      }${dvfDeltaPercent} %)`
                    : ''
                }`}
              </Text>
            ) : null}

            <View style={styles.presetsRow}>
              {DISCOUNT_PRESETS.map(preset => (
                <Chip
                  key={preset}
                  label={`-${preset} %`}
                  selected={discountPercent === preset}
                  onPress={() => setDiscountPercent(preset)}
                />
              ))}
            </View>

            <Text style={[metaStyle, styles.offerLabel]}>
              Offre simulée (-{discountPercent} %)
            </Text>
            <Text testID="negotiation-target-offer" style={offerStyle}>
              {formatPrice(targetOffer)}
            </Text>
            {typeof savings === 'number' ? (
              <Text testID="negotiation-savings" style={metaStyle}>
                Économie estimée : {formatPrice(savings)}
              </Text>
            ) : null}
          </View>

          <View testID="negotiation-arguments-card" style={cardStyle}>
            <Text style={titleStyle}>Arguments de négociation</Text>
            <View style={styles.argumentsList}>
              {negotiationArguments.map((arg, index) => (
                <Text
                  key={index}
                  testID={`negotiation-arg-${index}`}
                  style={bulletStyle}
                >
                  • {arg}
                </Text>
              ))}
            </View>
          </View>

          <View testID="negotiation-ai-card" style={cardStyle}>
            <Text style={titleStyle}>Stratégie d’offre IA</Text>
            <Text style={metaStyle}>
              {isAiUnlocked
                ? 'Analyse détaillée débloquée pour ce bien.'
                : `Débloquez une stratégie d’offre personnalisée (1 crédit · solde : ${creditsBalance}).`}
            </Text>
            {isAiUnlocked ? (
              <Text testID="negotiation-ai-result" style={bulletStyle}>
                {`Offre conseillée à ${formatPrice(
                  targetOffer,
                )} (-${discountPercent} %) appuyée sur ${
                  negotiationArguments.length
                } argument(s) du dossier.`}
              </Text>
            ) : (
              <Button
                testID="negotiation-unlock-button"
                title={
                  creditsBalance < 1
                    ? 'Obtenir des crédits'
                    : 'Débloquer l’analyse (1 crédit)'
                }
                variant="accent"
                size="md"
                block
                loading={isDebitingCredit}
                onPress={handleUnlockAiAnalysis}
                style={styles.unlockButton}
              />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  },
);

NegotiationScreen.displayName = 'NegotiationScreen';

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
    lineHeight: 20,
    marginTop: 6,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  offerLabel: {
    marginTop: spacing.md,
  },
  argumentsList: {
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  bulletText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
  },
  unlockButton: {
    marginTop: spacing.md,
  },
});
