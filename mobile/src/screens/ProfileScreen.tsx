import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { SegmentedControl } from '../components/SegmentedControl';
import { FormField } from '../components/FormField';
import { parseDigits } from '../utils/format';
import { RootStackParamList } from '../navigation/types';

export function ProfileScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const budget = useAppStore(s => s.budget);
  const setBudget = useAppStore(s => s.setBudget);
  const themeMode = useAppStore(s => s.themeMode);
  const setThemeMode = useAppStore(s => s.setThemeMode);

  const [idealBuy, setIdealBuy] = useState(budget.idealBuy?.toString() ?? '');
  const [maxBuy, setMaxBuy] = useState(budget.maxBuy?.toString() ?? '');
  const [idealRent, setIdealRent] = useState(
    budget.idealRent?.toString() ?? '',
  );
  const [maxRent, setMaxRent] = useState(budget.maxRent?.toString() ?? '');

  const handleSaveBudget = () => {
    setBudget({
      idealBuy: idealBuy.trim() ? parseDigits(idealBuy) : undefined,
      maxBuy: maxBuy.trim() ? parseDigits(maxBuy) : undefined,
      idealRent: idealRent.trim() ? parseDigits(idealRent) : undefined,
      maxRent: maxRent.trim() ? parseDigits(maxRent) : undefined,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profil</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Apparence</Text>
          <Text style={styles.cardHint}>
            Choisissez le thème de l'application, ou suivez le réglage de votre
            téléphone.
          </Text>
          <SegmentedControl
            value={themeMode}
            onChange={setThemeMode}
            options={[
              { value: 'light', label: 'Clair' },
              { value: 'dark', label: 'Sombre' },
              { value: 'system', label: 'Système' },
            ]}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mon budget</Text>
          <Text style={styles.cardHint}>
            Utilisé pour marquer les biens sous/dans/au-dessus de votre budget
            dans la liste, la fiche et le comparateur.
          </Text>

          <Text style={styles.groupLabel}>Achat</Text>
          <View style={styles.row}>
            <FormField
              style={styles.flexItem}
              mono
              label="Idéal (€)"
              value={idealBuy}
              onChangeText={setIdealBuy}
              keyboardType="number-pad"
              placeholder="0"
            />
            <FormField
              style={styles.flexItem}
              mono
              label="Max (€)"
              value={maxBuy}
              onChangeText={setMaxBuy}
              keyboardType="number-pad"
              placeholder="0"
            />
          </View>

          <Text style={styles.groupLabel}>Location</Text>
          <View style={styles.row}>
            <FormField
              style={styles.flexItem}
              mono
              label="Idéal (€/mois)"
              value={idealRent}
              onChangeText={setIdealRent}
              keyboardType="number-pad"
              placeholder="0"
            />
            <FormField
              style={styles.flexItem}
              mono
              label="Max (€/mois)"
              value={maxRent}
              onChangeText={setMaxRent}
              keyboardType="number-pad"
              placeholder="0"
            />
          </View>

          <Pressable onPress={handleSaveBudget} style={styles.saveButton}>
            <Text style={styles.saveLabel}>Enregistrer le budget</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Achats</Text>
          <Text style={styles.cardHint}>
            Retirer les pubs, acheter des crédits, restaurer vos achats.
          </Text>
          <Pressable
            style={styles.saveButton}
            onPress={() => navigation.navigate('Purchases')}
          >
            <Text style={styles.saveLabel}>Gérer les achats</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>À propos</Text>
          <Text style={styles.aboutText}>
            Appartment Looker · v0.1.0 (v1 en cours)
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    content: {
      padding: spacing.xl,
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    title: {
      fontFamily: fonts.displayExtraBold,
      fontSize: 24,
      color: colors.ink,
      marginBottom: spacing.xs,
    },
    card: {
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      gap: spacing.sm,
    },
    cardTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
    cardHint: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      color: colors.inkMuted,
      lineHeight: 16,
      marginTop: -4,
    },
    flexItem: { flex: 1 },
    groupLabel: {
      fontFamily: fonts.semibold,
      fontSize: 11,
      color: colors.inkMuted,
      marginTop: spacing.xs,
    },
    row: { flexDirection: 'row', gap: spacing.md },
    saveButton: {
      marginTop: spacing.sm,
      padding: 12,
      borderRadius: radius.md,
      backgroundColor: colors.accent,
      alignItems: 'center',
    },
    saveLabel: {
      color: colors.white,
      fontFamily: fonts.semibold,
      fontSize: 13,
    },
    aboutText: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.inkMuted,
    },
  });
