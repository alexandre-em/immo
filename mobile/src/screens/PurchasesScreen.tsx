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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../navigation/types';
import { PurchaseRow } from '../components/PurchaseRow';
import { getBalance } from '../services/api/credits';
import {
  CREDITS_PACKS,
  purchaseCreditsPack,
  purchaseRemoveAds,
  restorePurchases,
} from '../services/purchases';

export function PurchasesScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const adsRemoved = useAppStore(s => s.adsRemoved);
  const credits = useAppStore(s => s.credits);
  const setCredits = useAppStore(s => s.setCredits);

  const [purchasePending, setPurchasePending] = useState(false);
  const [restorePending, setRestorePending] = useState(false);
  const [pendingPackId, setPendingPackId] = useState<string | null>(null);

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

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Retour"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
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
    back: {
      width: 36,
      height: 36,
      borderRadius: radius.circle,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backGlyph: { fontSize: 20, color: colors.ink, marginTop: -2 },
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
