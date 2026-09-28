import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {colors, fonts, radius, spacing} from '../theme/tokens';
import {useAppStore} from '../store/useAppStore';

export function ProfilScreen() {
  const isPremium = useAppStore(s => s.isPremium);
  const togglePremium = useAppStore(s => s.togglePremium);
  const budget = useAppStore(s => s.budget);
  const setBudget = useAppStore(s => s.setBudget);

  const [idealAchat, setIdealAchat] = useState(budget.idealAchat?.toString() ?? '');
  const [maxAchat, setMaxAchat] = useState(budget.maxAchat?.toString() ?? '');
  const [idealLocation, setIdealLocation] = useState(budget.idealLocation?.toString() ?? '');
  const [maxLocation, setMaxLocation] = useState(budget.maxLocation?.toString() ?? '');

  const parse = (v: string) => (v.trim() ? Number(v.replace(/[^0-9]/g, '')) : undefined);

  const handleSaveBudget = () => {
    setBudget({
      idealAchat: parse(idealAchat),
      maxAchat: parse(maxAchat),
      idealLocation: parse(idealLocation),
      maxLocation: parse(maxLocation),
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profil</Text>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Statut</Text>
            <View style={[styles.statusPill, {backgroundColor: isPremium ? colors.premiumSoft : colors.surface2}]}>
              <Text style={[styles.statusPillLabel, {color: isPremium ? colors.premium : colors.inkMuted}]}>
                {isPremium ? 'Premium' : 'Gratuit'}
              </Text>
            </View>
          </View>
          <View style={styles.devToggleRow}>
            <View style={{flex: 1}}>
              <Text style={styles.devToggleLabel}>Basculer Premium (dev)</Text>
              <Text style={styles.devToggleHint}>
                Affordance de test — pas de vrai paiement. IAP à brancher (RevenueCat / StoreKit / Play Billing).
              </Text>
            </View>
            <Switch value={isPremium} onValueChange={togglePremium} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mon budget</Text>
          <Text style={styles.cardHint}>
            Utilisé pour marquer les biens sous/dans/au-dessus de votre budget dans la liste, la fiche et le
            comparateur.
          </Text>

          <Text style={styles.groupLabel}>Achat</Text>
          <View style={styles.row}>
            <BudgetField label="Idéal (€)" value={idealAchat} onChangeText={setIdealAchat} />
            <BudgetField label="Max (€)" value={maxAchat} onChangeText={setMaxAchat} />
          </View>

          <Text style={styles.groupLabel}>Location</Text>
          <View style={styles.row}>
            <BudgetField label="Idéal (€/mois)" value={idealLocation} onChangeText={setIdealLocation} />
            <BudgetField label="Max (€/mois)" value={maxLocation} onChangeText={setMaxLocation} />
          </View>

          <Pressable onPress={handleSaveBudget} style={styles.saveButton}>
            <Text style={styles.saveLabel}>Enregistrer le budget</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>À propos</Text>
          <Text style={styles.aboutText}>Appartment Looker · v0.1.0 (v1 en cours)</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function BudgetField({
  label,
  value,
  onChangeText,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
}) {
  return (
    <View style={{flex: 1}}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor="#9AA1AC"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  content: {padding: spacing.xl, gap: spacing.lg, paddingBottom: spacing.xxl},
  title: {fontFamily: fonts.displayExtraBold, fontSize: 24, color: colors.ink, marginBottom: spacing.xs},
  card: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  cardHeaderRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  cardTitle: {fontFamily: fonts.semibold, fontSize: 14, color: colors.ink},
  cardHint: {fontFamily: fonts.regular, fontSize: 11.5, color: colors.inkMuted, lineHeight: 16, marginTop: -4},
  statusPill: {paddingVertical: 4, paddingHorizontal: 10, borderRadius: 10},
  statusPillLabel: {fontFamily: fonts.semibold, fontSize: 11},
  devToggleRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs},
  devToggleLabel: {fontFamily: fonts.medium, fontSize: 12.5, color: colors.ink},
  devToggleHint: {fontFamily: fonts.regular, fontSize: 10.5, color: colors.inkMuted, marginTop: 2, lineHeight: 14},
  groupLabel: {fontFamily: fonts.semibold, fontSize: 11, color: colors.inkMuted, marginTop: spacing.xs},
  row: {flexDirection: 'row', gap: spacing.md},
  fieldLabel: {fontFamily: fonts.medium, fontSize: 11, color: colors.inkMuted, marginBottom: 5},
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.ink,
    backgroundColor: colors.bg,
  },
  saveButton: {
    marginTop: spacing.sm,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
  },
  saveLabel: {color: colors.white, fontFamily: fonts.semibold, fontSize: 13},
  aboutText: {fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted},
});
