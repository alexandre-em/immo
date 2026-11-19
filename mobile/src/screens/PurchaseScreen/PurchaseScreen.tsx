import React, { memo, useCallback, useMemo, useState } from 'react';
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
import { CreditsButton } from '../../components/ui/CreditsButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectCreditsBalance } from '../../store/slices/creditsSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import { CreditPacksSection, type CreditPack } from './CreditPacksSection';
import { RemoveAdsCard } from './RemoveAdsCard';

const REWARDED_ADS_PER_CREDIT = 10;

export type PurchaseScreenProps = Partial<RootStackScreenProps<'Purchase'>>;

export const PurchaseScreen = memo<PurchaseScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const storeCreditsBalance = useAppSelector(selectCreditsBalance);
  const [bonusCredits, setBonusCredits] = useState(0);
  const [isAdFree, setIsAdFree] = useState(false);
  const [adsWatched, setAdsWatched] = useState(0);
  const [dailyRewardClaimed, setDailyRewardClaimed] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const creditsBalance = storeCreditsBalance + bonusCredits;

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

  const handleBack = useCallback(() => {
    navigation?.goBack();
  }, [navigation]);

  const handleRemoveAdsPurchase = useCallback(() => {
    setIsAdFree(true);
    setBonusCredits(prev => prev + 1);
    setFeedbackMessage('Publicités supprimées et 1 crédit IA offert.');
  }, []);

  const handleSelectPack = useCallback((pack: CreditPack) => {
    setBonusCredits(prev => prev + pack.credits);
    setFeedbackMessage(
      `${pack.title} activé : +${pack.credits} crédits IA ajoutés.`,
    );
  }, []);

  const handleWatchRewardedAd = useCallback(() => {
    if (dailyRewardClaimed) {
      return;
    }
    const nextCount = adsWatched + 1;
    if (nextCount >= REWARDED_ADS_PER_CREDIT) {
      setAdsWatched(REWARDED_ADS_PER_CREDIT);
      setDailyRewardClaimed(true);
      setBonusCredits(prev => prev + 1);
      setFeedbackMessage(
        '1 crédit IA gagné grâce aux publicités récompensées.',
      );
      return;
    }
    setAdsWatched(nextCount);
  }, [adsWatched, dailyRewardClaimed]);

  const handleRestorePurchases = useCallback(() => {
    setFeedbackMessage('Vos achats précédents ont été vérifiés.');
  }, []);

  return (
    <SafeAreaView
      testID="screen-purchase"
      edges={['top']}
      style={containerStyle}
    >
      <ScrollView
        contentContainerStyle={styles.content}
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

        {feedbackMessage ? (
          <Text testID="purchase-feedback" style={feedbackStyle}>
            {feedbackMessage}
          </Text>
        ) : null}

        <CreditPacksSection
          onSelectPack={handleSelectPack}
          style={styles.section}
        />

        <RemoveAdsCard
          isAdFree={isAdFree}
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
            10 publicités vidéo récompensées = 1 crédit IA (plafond 1 crédit /
            24h).
          </Text>
          <Button
            testID="purchase-rewarded-button"
            title={
              dailyRewardClaimed
                ? 'Plafond journalier atteint (1/24h)'
                : 'Regarder une pub (+1/10)'
            }
            variant="secondary"
            size="md"
            block
            disabled={dailyRewardClaimed}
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
