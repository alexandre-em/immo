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

import { CreditsButton } from '../../components/ui/CreditsButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectCreditsBalance } from '../../store/slices/creditsSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import { RemoveAdsCard } from './RemoveAdsCard';

export type PurchaseScreenProps = Partial<RootStackScreenProps<'Purchase'>>;

export const PurchaseScreen = memo<PurchaseScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const [isAdFree, setIsAdFree] = useState(false);

  const containerStyle = useMemo<ViewStyle[]>(
    () => [styles.safeArea, { backgroundColor: colors.crepi }],
    [colors.crepi],
  );
  const balanceCardStyle = useMemo<ViewStyle[]>(
    () => [
      styles.balanceCard,
      { backgroundColor: colors.papier, borderColor: colors.trait },
    ],
    [colors.papier, colors.trait],
  );
  const balanceLabelStyle = useMemo<TextStyle[]>(
    () => [styles.balanceLabel, { color: colors.muted }],
    [colors.muted],
  );
  const balanceValueStyle = useMemo<TextStyle[]>(
    () => [styles.balanceValue, { color: colors.ardoise }],
    [colors.ardoise],
  );
  const balanceHintStyle = useMemo<TextStyle[]>(
    () => [styles.balanceHint, { color: colors.muted }],
    [colors.muted],
  );

  const handleBack = useCallback(() => {
    navigation?.goBack();
  }, [navigation]);
  const handleRemoveAdsPurchase = useCallback(() => {
    setIsAdFree(true);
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
        <View testID="purchase-balance-card" style={balanceCardStyle}>
          <Text style={balanceLabelStyle}>Solde disponible</Text>
          <Text testID="purchase-balance-value" style={balanceValueStyle}>
            {creditsBalance} {creditsBalance > 1 ? 'crédits IA' : 'crédit IA'}
          </Text>
          <Text style={balanceHintStyle}>
            1 crédit = 1 analyse complète d’un bien. Aucun crédit n’est débité
            en cas d’échec technique.
          </Text>
        </View>
        <RemoveAdsCard
          isAdFree={isAdFree}
          onPurchase={handleRemoveAdsPurchase}
          style={styles.section}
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
  balanceCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    ...doorArc.card,
  },
  balanceLabel: { fontFamily: fonts.body, fontSize: fontSize.label },
  balanceValue: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitle,
    fontWeight: '700',
    marginTop: 4,
  },
  balanceHint: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    lineHeight: 17,
    marginTop: 6,
  },
  section: { marginTop: spacing.md },
});
