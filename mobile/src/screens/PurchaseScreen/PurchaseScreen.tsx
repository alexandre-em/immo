import React, { memo, useCallback, useMemo } from 'react';
import {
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

export type PurchaseScreenProps = Partial<RootStackScreenProps<'Purchase'>>;

/**
 * Écran Boutique & Crédits IA (couche 1 : en-tête + solde actuel).
 */
export const PurchaseScreen = memo<PurchaseScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const creditsBalance = useAppSelector(selectCreditsBalance);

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

  return (
    <SafeAreaView
      testID="screen-purchase"
      edges={['top']}
      style={containerStyle}
    >
      <View style={styles.content}>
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
      </View>
    </SafeAreaView>
  );
});

PurchaseScreen.displayName = 'PurchaseScreen';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  header: {
    paddingHorizontal: 0,
  },
  balanceCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    ...doorArc.card,
  },
  balanceLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
  },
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
});
