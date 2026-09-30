import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { PurchaseRow } from '../components/PurchaseRow';
import { getBalance } from '../services/api/credits';
import {
  AD_VIEWS_PER_CREDIT,
  CREDITS_PACKS,
  purchaseCreditsPack,
  purchaseRemoveAds,
  restorePurchases,
  watchRewardedAd,
} from '../services/purchases';

export function PurchasesScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const adsRemoved = useAppStore(s => s.adsRemoved);
  const credits = useAppStore(s => s.credits);
  const setCredits = useAppStore(s => s.setCredits);
  const adRewardProgress = useAppStore(s => s.adRewardProgress);

  const [purchasePending, setPurchasePending] = useState(false);
  const [restorePending, setRestorePending] = useState(false);
  const [pendingPackId, setPendingPackId] = useState<string | null>(null);
  const [adPending, setAdPending] = useState(false);

  useEffect(() => {
    // Best-effort reconciliation against the backend's authoritative
    // balance — the local count (shown immediately, works offline) stands
    // if this fails or the backend isn't reachable.
    getBalance()
      .then(({ balance }) => setCredits(balance))
      .catch(() => {});
  }, [setCredits]);

  const handlePurchase = async () => {
    setPurchasePending(true);
    try {
      await purchaseRemoveAds();
    } finally {
      setPurchasePending(false);
    }
  };

  const handleRestore = async () => {
    setRestorePending(true);
    try {
      const result = await restorePurchases();
      Alert.alert(
        'Restauration',
        result.adsRemoved
          ? 'Vos achats ont été restaurés.'
          : 'Aucun achat trouvé pour ce compte.',
      );
    } catch {
      Alert.alert('Erreur', 'Impossible de restaurer vos achats.');
    } finally {
      setRestorePending(false);
    }
  };

  const handleBuyPack = async (packId: string) => {
    setPendingPackId(packId);
    try {
      await purchaseCreditsPack(packId);
    } finally {
      setPendingPackId(null);
    }
  };

  const handleWatchAd = async () => {
    setAdPending(true);
    try {
      await watchRewardedAd();
    } finally {
      setAdPending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Achats</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <PurchaseRow
          title="Retirer les pubs"
          description="Supprime définitivement les publicités de l'application."
          priceLabel="1,50 €"
          owned={adsRemoved}
          pending={purchasePending}
          onPress={handlePurchase}
        />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Crédits IA</Text>
            <Text style={styles.balance}>Solde : {credits} crédits</Text>
          </View>
          <Text style={styles.sectionHint}>
            Les fonctionnalités IA arrivent en v2 — les crédits achetés
            s'accumulent dès maintenant, rien ne les consomme encore.
          </Text>
          <View style={styles.packGrid}>
            {CREDITS_PACKS.map(pack => {
              const pending = pendingPackId === pack.id;
              return (
                <Pressable
                  key={pack.id}
                  disabled={pending}
                  onPress={() => handleBuyPack(pack.id)}
                  style={styles.packCard}
                >
                  {pending ? (
                    <ActivityIndicator size="small" color={colors.accent} />
                  ) : (
                    <>
                      <Text style={styles.packCredits}>{pack.credits}</Text>
                      <Text style={styles.packUnit}>crédits</Text>
                      <Text style={styles.packPrice}>{pack.priceLabel}</Text>
                    </>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gagner des crédits</Text>
          <Text style={styles.sectionHint}>
            Regardez une pub pour progresser. 1 crédit toutes les{' '}
            {AD_VIEWS_PER_CREDIT} pubs vues.
          </Text>
          <View style={styles.adRow}>
            <View style={styles.adDots}>
              {Array.from({ length: AD_VIEWS_PER_CREDIT }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.adDot,
                    i < adRewardProgress && styles.adDotFilled,
                  ]}
                />
              ))}
            </View>
            <Pressable
              disabled={adPending}
              onPress={handleWatchAd}
              style={styles.adButton}
            >
              {adPending ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.adButtonLabel}>Regarder une pub</Text>
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.restoreCard}>
          <Text style={styles.restoreHint}>
            Retrouvez vos achats si vous changez de téléphone ou réinstallez
            l'application.
          </Text>
          <Pressable
            disabled={restorePending}
            onPress={handleRestore}
            style={styles.restoreButton}
          >
            <Text style={styles.restoreLabel}>
              {restorePending ? 'Restauration…' : 'Restaurer mes achats'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
    },
    title: {
      fontFamily: fonts.displayExtraBold,
      fontSize: 19,
      color: colors.ink,
    },
    content: {
      padding: spacing.xl,
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    section: { gap: spacing.sm },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    sectionTitle: {
      fontFamily: fonts.semibold,
      fontSize: 14,
      color: colors.ink,
    },
    balance: {
      fontFamily: fonts.monoSemibold,
      fontSize: 12.5,
      color: colors.accentDeep,
    },
    sectionHint: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      color: colors.inkMuted,
      lineHeight: 16,
    },
    packGrid: { flexDirection: 'row', gap: spacing.sm },
    packCard: {
      flex: 1,
      minHeight: 84,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      padding: spacing.sm,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    packCredits: {
      fontFamily: fonts.displayExtraBold,
      fontSize: 18,
      color: colors.ink,
    },
    packUnit: {
      fontFamily: fonts.regular,
      fontSize: 10.5,
      color: colors.inkMuted,
    },
    packPrice: {
      fontFamily: fonts.monoSemibold,
      fontSize: 12,
      color: colors.accentStrong,
      marginTop: 4,
    },
    adRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.xs,
    },
    adDots: { flexDirection: 'row', gap: 6 },
    adDot: {
      width: 9,
      height: 9,
      borderRadius: radius.circle,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.line,
    },
    adDotFilled: { backgroundColor: colors.accent, borderColor: colors.accent },
    adButton: {
      paddingVertical: 9,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.accent,
      minWidth: 140,
      alignItems: 'center',
    },
    adButtonLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12.5,
      color: colors.white,
    },
    restoreCard: {
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.accentDeepSoft,
      gap: spacing.sm,
    },
    restoreHint: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.accentDeep,
      lineHeight: 17,
    },
    restoreButton: {
      alignSelf: 'flex-start',
      paddingVertical: 10,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.accentDeep,
    },
    restoreLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12.5,
      color: colors.white,
    },
  });
