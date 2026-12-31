import React, {
  memo,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight';

import { Button } from '../../components/ui/Button';
import { CreditsButton } from '../../components/ui/CreditsButton';
import { FLOATING_TAB_BAR_CLEARANCE } from '../../components/ui/FloatingTabBar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../components/ui/SegmentedControl';
import { Tag } from '../../components/ui/Tag';
import { TextField } from '../../components/ui/TextField';
import type { MainTabScreenProps } from '../../navigation/types';
import { apiRequest } from '../../services/apiClient';
import { AUTH_SESSION_STORAGE_KEY } from '../../services/authService';
import { useAppSelector } from '../../store/hooks';
import {
  selectCreditsBalance,
  selectIsAdFree,
} from '../../store/slices/creditsSlice';
import type { ThemeMode } from '../../theme/resolveTheme';
import { useTheme } from '../../theme/ThemeProvider';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';

export const PROFILE_BUDGET_STORAGE_KEY = '@carnet_immo/budget';

const THEME_OPTIONS: SegmentOption<ThemeMode>[] = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Système' },
];

export type ProfileScreenProps = Partial<MainTabScreenProps<'profile'>>;

/**
 * Écran "Profil" (couche 2 : budget d'acquisition idéal/max persisté + thème + crédits).
 */
export const ProfileScreen = memo<ProfileScreenProps>(({ navigation }) => {
  const { colors, themeMode, setThemeMode } = useTheme();
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const keyboardHeight = useKeyboardHeight();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const isAdFree = useAppSelector(selectIsAdFree);

  const [idealBudget, setIdealBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [budgetSaved, setBudgetSaved] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [accountDeleted, setAccountDeleted] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(PROFILE_BUDGET_STORAGE_KEY)
      .then(raw => {
        if (!active || !raw) {
          return;
        }
        const parsed = JSON.parse(raw) as {
          ideal?: string;
          max?: string;
        };
        if (typeof parsed.ideal === 'string') {
          setIdealBudget(parsed.ideal);
        }
        if (typeof parsed.max === 'string') {
          setMaxBudget(parsed.max);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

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
  const metaStyle = useMemo<TextStyle[]>(
    () => [styles.metaText, { color: colors.muted }],
    [colors.muted],
  );
  const feedbackStyle = useMemo<TextStyle[]>(
    () => [styles.feedbackText, { color: colors.persienne }],
    [colors.persienne],
  );

  const handleDeleteAccount = useCallback(async () => {
    setIsDeletingAccount(true);
    setAccountDeleted(false);
    try {
      await apiRequest('/account', { method: 'DELETE' });
      await Promise.all([
        AsyncStorage.removeItem(AUTH_SESSION_STORAGE_KEY),
        AsyncStorage.removeItem(PROFILE_BUDGET_STORAGE_KEY),
      ]);
      setIdealBudget('');
      setMaxBudget('');
      setAccountDeleted(true);
    } finally {
      setIsDeletingAccount(false);
    }
  }, []);

  const handleOpenPurchase = useCallback(() => {
    navigation?.navigate('Purchase');
  }, [navigation]);

  const handleSaveBudget = useCallback(async () => {
    setBudgetSaved(false);
    await AsyncStorage.setItem(
      PROFILE_BUDGET_STORAGE_KEY,
      JSON.stringify({
        ideal: idealBudget.trim(),
        max: maxBudget.trim(),
      }),
    );
    setBudgetSaved(true);
  }, [idealBudget, maxBudget]);

  return (
    <SafeAreaView
      testID="screen-profile"
      edges={['top']}
      style={containerStyle}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom:
              FLOATING_TAB_BAR_CLEARANCE + bottomInset + keyboardHeight,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          testID="profile-header"
          title="Profil"
          subtitle="Préférences et crédits IA"
          rightAction={
            <CreditsButton
              testID="profile-credits-badge"
              credits={creditsBalance}
              onPress={handleOpenPurchase}
            />
          }
          style={styles.header}
        />
        <AdBannerSlot />

        <View testID="profile-budget-card" style={cardStyle}>
          <Text style={titleStyle}>Budget d’acquisition</Text>
          <Text style={metaStyle}>
            Sert de repère lors de l’évaluation budgétaire et de la comparaison
            des biens.
          </Text>
          <View style={styles.budgetRow}>
            <TextField
              testID="profile-budget-ideal-input"
              label="Budget idéal"
              optional
              unit="€"
              placeholder="280000"
              keyboardType="numeric"
              value={idealBudget}
              onChangeText={value => {
                setIdealBudget(value);
                setBudgetSaved(false);
              }}
              containerStyle={styles.halfField}
            />
            <TextField
              testID="profile-budget-max-input"
              label="Budget max"
              optional
              unit="€"
              placeholder="330000"
              keyboardType="numeric"
              value={maxBudget}
              onChangeText={value => {
                setMaxBudget(value);
                setBudgetSaved(false);
              }}
              containerStyle={styles.halfField}
            />
          </View>
          {budgetSaved ? (
            <Text testID="profile-budget-saved" style={feedbackStyle}>
              Budget enregistré.
            </Text>
          ) : null}
          <Button
            testID="profile-budget-save-button"
            title="Enregistrer le budget"
            variant="secondary"
            size="md"
            block
            onPress={handleSaveBudget}
            style={styles.actionButton}
          />
        </View>

        <View testID="profile-theme-card" style={cardStyle}>
          <Text style={titleStyle}>Apparence</Text>
          <Text style={metaStyle}>
            Choisissez le mode Clair (Crépi) ou Sombre (Ardoise).
          </Text>
          <View style={styles.segmented}>
            <SegmentedControl
              value={themeMode}
              onChange={setThemeMode}
              options={THEME_OPTIONS}
            />
          </View>
        </View>

        <View testID="profile-credits-card" style={cardStyle}>
          <View style={styles.rowHeader}>
            <Text style={titleStyle}>Crédits IA & Publicités</Text>
            <Tag label={isAdFree ? 'Sans pub' : 'Avec pub'} />
          </View>
          <Text style={metaStyle}>
            Solde actuel : {creditsBalance}{' '}
            {creditsBalance > 1 ? 'crédits IA' : 'crédit IA'}.
          </Text>
          <Button
            testID="profile-purchase-button"
            title="Ouvrir la boutique"
            variant="secondary"
            size="md"
            block
            onPress={handleOpenPurchase}
            style={styles.actionButton}
          />
        </View>

        <View testID="profile-privacy-card" style={cardStyle}>
          <Text style={titleStyle}>Données & confidentialité</Text>
          <Text style={metaStyle}>
            Supprimez l’ensemble de vos biens et votre session locale.
          </Text>
          {accountDeleted ? (
            <Text testID="profile-account-deleted" style={feedbackStyle}>
              Données supprimées.
            </Text>
          ) : null}
          <Button
            testID="profile-delete-account-button"
            title="Supprimer mes données"
            variant="secondary"
            size="md"
            block
            loading={isDeletingAccount}
            onPress={handleDeleteAccount}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
});

ProfileScreen.displayName = 'ProfileScreen';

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
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    flexShrink: 1,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
    marginTop: 6,
  },
  budgetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  halfField: {
    flex: 1,
  },
  feedbackText: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  segmented: {
    marginTop: spacing.md,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
