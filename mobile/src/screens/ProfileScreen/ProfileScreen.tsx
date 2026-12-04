import React, { memo, useCallback, useMemo } from 'react';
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
import {
  SegmentedControl,
  type SegmentOption,
} from '../../components/ui/SegmentedControl';
import { Tag } from '../../components/ui/Tag';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import {
  selectCreditsBalance,
  selectIsAdFree,
} from '../../store/slices/creditsSlice';
import type { ThemeMode } from '../../theme/resolveTheme';
import { useTheme } from '../../theme/ThemeProvider';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';

const THEME_OPTIONS: SegmentOption<ThemeMode>[] = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Système' },
];

export type ProfileScreenProps = Partial<MainTabScreenProps<'profile'>>;

/**
 * Écran "Profil" (couche 1 : shell, thème clair/sombre et accès Crédits & Boutique).
 */
export const ProfileScreen = memo<ProfileScreenProps>(({ navigation }) => {
  const { colors, themeMode, setThemeMode } = useTheme();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const isAdFree = useAppSelector(selectIsAdFree);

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

  const handleOpenPurchase = useCallback(() => {
    navigation?.navigate('Purchase');
  }, [navigation]);

  return (
    <SafeAreaView
      testID="screen-profile"
      edges={['top']}
      style={containerStyle}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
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
  segmented: {
    marginTop: spacing.md,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
