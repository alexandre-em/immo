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

import { Button } from '../../components/ui/Button';
import { CreditsButton } from '../../components/ui/CreditsButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { showRewardedAd } from '../../services/rewardedAdService';
import {
  claimAdRewardThunk,
  fetchAdRewardStatusThunk,
  fetchCreditsBalanceThunk,
  fetchEntitlementsThunk,
  grantAdFreeEntitlementThunk,
  grantCreditsThunk,
  REWARDED_ADS_PER_CREDIT,
  selectCreditsBalance,
  selectCreditsRequestError,
  selectDailyRewardClaimed,
  selectIsAdFree,
  selectIsCreditsRequestPending,
  selectRewardedAdsWatched,
} from '../../store/slices/creditsSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import { CreditPacksSection, type CreditPack } from './CreditPacksSection';
import { RemoveAdsCard } from './RemoveAdsCard';

export type PurchaseScreenProps = Partial<RootStackScreenProps<'Purchase'>>;

export const PurchaseScreen = memo<PurchaseScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const dispatch = useAppDispatch();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const isAdFree = useAppSelector(selectIsAdFree);
  const adsWatched = useAppSelector(selectRewardedAdsWatched);
  const dailyRewardClaimed = useAppSelector(selectDailyRewardClaimed);
  const isGranting = useAppSelector(state =>
    selectIsCreditsRequestPending(state, 'grant'),
  );
  const isGrantingAdFree = useAppSelector(state =>
    selectIsCreditsRequestPending(state, 'grantAdFree'),
  );
  const grantError = useAppSelector(state =>
    selectCreditsRequestError(state, 'grant'),
  );
  const grantAdFreeError = useAppSelector(state =>
    selectCreditsRequestError(state, 'grantAdFree'),
  );
  const [purchasingPackId, setPurchasingPackId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const isBusy = isGranting || isGrantingAdFree;
  const activeError = grantError ?? grantAdFreeError;

  useEffect(() => {
    dispatch(fetchEntitlementsThunk());
    dispatch(fetchAdRewardStatusThunk());
  }, [dispatch]);

  const containerStyle = useMemo<ViewStyle[]>(
    () => [styles.safeArea, { backgroundColor: colors.crepi }],
    [colors.crepi],
  );
  const cardSurfaceStyle = useMemo<ViewStyle[]>(
    () => [
      styles.card,
      { backgroundColor: colors.papier, borderColor: colors.trait },
    ],
    [colors.papier, colors.trait],
  );
  const labelStyle = useMemo<TextStyle[]>(
    () => [styles.label, { color: colors.muted }],
    [colors.muted],
  );
  const balanceValueStyle = useMemo<TextStyle[]>(
    () => [styles.balanceValue, { color: colors.ardoise }],
    [colors.ardoise],
  );
  const sectionTitleStyle = useMemo<TextStyle[]>(
    () => [styles.rewardTitle, { color: colors.ardoise }],
    [colors.ardoise],
  );
  const hintStyle = useMemo<TextStyle[]>(
    () => [styles.hint, { color: colors.muted }],
    [colors.muted],
  );
  const feedbackStyle = useMemo<TextStyle[]>(
    () => [styles.feedback, { color: colors.persienne }],
    [colors.persienne],
  );
  const errorStyle = useMemo<TextStyle[]>(
    () => [styles.feedback, { color: colors.brique }],
    [colors.brique],
  );

  const handleBack = useCallback(() => {
    navigation?.goBack();
  }, [navigation]);

  const handleRemoveAdsPurchase = useCallback(async () => {
    setFeedbackMessage(null);
    const entitlementResult = await dispatch(grantAdFreeEntitlementThunk());
    if (!grantAdFreeEntitlementThunk.fulfilled.match(entitlementResult)) {
      return;
    }
    const creditResult = await dispatch(
      grantCreditsThunk({
        amount: 1,
        referenceId: `remove-ads-${Date.now()}`,
        reason: 'grant',
      }),
    );
    if (grantCreditsThunk.fulfilled.match(creditResult)) {
      setFeedbackMessage('Publicités supprimées et 1 crédit IA offert.');
    }
  }, [dispatch]);

  const handleSelectPack = useCallback(
    async (pack: CreditPack) => {
      setPurchasingPackId(pack.id);
      setFeedbackMessage(null);
      const result = await dispatch(
        grantCreditsThunk({
          amount: pack.credits,
          referenceId: `${pack.id}-${Date.now()}`,
          reason: 'purchase',
        }),
      );
      setPurchasingPackId(null);
      if (grantCreditsThunk.fulfilled.match(result)) {
        setFeedbackMessage(
          `${pack.title} activé : +${pack.credits} crédits IA ajoutés.`,
        );
      }
    },
    [dispatch],
  );

  const handleWatchRewardedAd = useCallback(async () => {
    if (dailyRewardClaimed || isBusy) {
      return;
    }
    setFeedbackMessage(null);
    try {
      const adResult = await showRewardedAd();
      if (!adResult.earned) {
        setFeedbackMessage(
          'Regardez la vidéo jusqu’au bout pour valider votre progression.',
        );
        return;
      }
      const result = await dispatch(claimAdRewardThunk());
      if (claimAdRewardThunk.fulfilled.match(result)) {
        if (result.payload.grantedCredit) {
          setFeedbackMessage(
            '1 crédit IA gagné grâce aux 10 publicités récompensées !',
          );
        } else if (result.payload.alreadyClaimedToday) {
          setFeedbackMessage('Plafond journalier atteint : revenez demain.');
        } else {
          setFeedbackMessage(
            `Progression enregistrée (${result.payload.progressCount}/${REWARDED_ADS_PER_CREDIT}). Revenez demain pour la suivante !`,
          );
        }
      }
    } catch (err) {
      setFeedbackMessage(
        err instanceof Error
          ? err.message
          : 'Publicité indisponible pour le moment.',
      );
    }
  }, [dailyRewardClaimed, dispatch, isBusy]);

  const handleRestorePurchases = useCallback(async () => {
    setFeedbackMessage(null);
    await Promise.all([
      dispatch(fetchEntitlementsThunk()),
      dispatch(fetchCreditsBalanceThunk()),
    ]);
    setFeedbackMessage('Vos achats précédents ont été vérifiés.');
  }, [dispatch]);

  return (
    <SafeAreaView
      testID="screen-purchase"
      edges={['top']}
      style={containerStyle}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: spacing.xxl + bottomInset },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          testID="purchase-header"
          title="Crédits & Boutique"
          subtitle="Analyses IA et suppression des publicités"
          onBack={handleBack}
          rightAction={
            <CreditsButton
              testID="purchase-credits-badge"
              credits={creditsBalance}
            />
          }
          style={styles.header}
        />

        <View testID="purchase-balance-card" style={cardSurfaceStyle}>
          <Text style={labelStyle}>Solde disponible</Text>
          <Text testID="purchase-balance-value" style={balanceValueStyle}>
            {creditsBalance} {creditsBalance > 1 ? 'crédits IA' : 'crédit IA'}
          </Text>
          <Text style={hintStyle}>
            1 crédit = 1 analyse complète d’un bien. Aucun crédit n’est débité
            en cas d’échec technique.
          </Text>
        </View>

        {activeError ? (
          <Text testID="purchase-error" style={errorStyle}>
            {activeError}
          </Text>
        ) : null}

        {feedbackMessage ? (
          <Text testID="purchase-feedback" style={feedbackStyle}>
            {feedbackMessage}
          </Text>
        ) : null}

        <CreditPacksSection
          purchasingPackId={purchasingPackId}
          onSelectPack={handleSelectPack}
          style={styles.section}
        />

        <RemoveAdsCard
          isAdFree={isAdFree}
          loading={isGrantingAdFree || (isGranting && !purchasingPackId)}
          onPurchase={handleRemoveAdsPurchase}
          style={styles.section}
        />

        <View
          testID="purchase-rewarded-card"
          style={[cardSurfaceStyle, styles.section]}
        >
          <View style={styles.rewardHeader}>
            <Text style={sectionTitleStyle}>Gagner 1 crédit gratuit</Text>
            <Tag label={`${adsWatched}/${REWARDED_ADS_PER_CREDIT}`} />
          </View>
          <Text style={hintStyle}>
            10 publicités vidéo récompensées (max 1/jour) = 1 crédit IA.
          </Text>
          <Button
            testID="purchase-rewarded-button"
            title={
              dailyRewardClaimed
                ? 'Pub du jour déjà validée (revenez demain)'
                : `Regarder une pub (${adsWatched}/${REWARDED_ADS_PER_CREDIT})`
            }
            variant="secondary"
            size="md"
            block
            disabled={dailyRewardClaimed || isBusy}
            onPress={handleWatchRewardedAd}
            style={styles.rewardButton}
          />
        </View>

        <Button
          testID="purchase-restore-button"
          title="Restaurer mes achats"
          variant="text"
          size="md"
          onPress={handleRestorePurchases}
          style={styles.restoreButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
});

PurchaseScreen.displayName = 'PurchaseScreen';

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
  label: { fontFamily: fonts.body, fontSize: fontSize.label },
  balanceValue: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitle,
    fontWeight: '700',
    marginTop: 4,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    lineHeight: 17,
    marginTop: 6,
  },
  feedback: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  section: { marginTop: spacing.lg },
  rewardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  rewardTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    flexShrink: 1,
  },
  rewardButton: { marginTop: spacing.md },
  restoreButton: { marginTop: spacing.md, alignSelf: 'center' },
});
