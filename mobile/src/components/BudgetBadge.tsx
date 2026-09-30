import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { BudgetState, getBudgetFit, getBudgetFor } from '../types/budget';
import { TransactionType } from '../types/property';

interface BudgetBadgeProps {
  price: number;
  budget: BudgetState;
  transaction: TransactionType;
}

export function BudgetBadge({ price, budget, transaction }: BudgetBadgeProps) {
  const colors = useThemeColors();

  const fit = getBudgetFit(price, budget, transaction);
  if (!fit) return null;

  const fitColor = {
    under_budget: colors.good,
    within_budget: colors.warn,
    over_budget: colors.critical,
  };
  const fitSoft = {
    under_budget: colors.goodSoft,
    within_budget: colors.warnSoft,
    over_budget: colors.criticalSoft,
  };

  const { max } = getBudgetFor(budget, transaction);
  const label =
    fit === 'under_budget'
      ? 'Sous budget'
      : fit === 'over_budget' && max
      ? `+${Math.round(((price - max) / max) * 100)}% vs budget max`
      : 'Dans le budget';

  return (
    <View style={[styles.badge, { backgroundColor: fitSoft[fit] }]}>
      <Text style={[styles.label, { color: fitColor[fit] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  label: { fontFamily: fonts.semibold, fontSize: 10.5 },
});
