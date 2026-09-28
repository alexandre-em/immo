import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, fonts, radius} from '../theme/tokens';
import {BudgetState, getBudgetFit, getBudgetFor} from '../types/budget';
import {TransactionType} from '../types/property';

interface BudgetBadgeProps {
  price: number;
  budget: BudgetState;
  transaction: TransactionType;
}

const FIT_COLOR = {
  sous_budget: colors.good,
  dans_budget: colors.warn,
  au_dessus: colors.critical,
};

const FIT_SOFT = {
  sous_budget: colors.goodSoft,
  dans_budget: colors.warnSoft,
  au_dessus: colors.criticalSoft,
};

export function BudgetBadge({price, budget, transaction}: BudgetBadgeProps) {
  const fit = getBudgetFit(price, budget, transaction);
  if (!fit) return null;

  const {max} = getBudgetFor(budget, transaction);
  const label =
    fit === 'sous_budget'
      ? 'Sous budget'
      : fit === 'au_dessus' && max
        ? `+${Math.round(((price - max) / max) * 100)}% vs budget max`
        : 'Dans le budget';

  return (
    <View style={[styles.badge, {backgroundColor: FIT_SOFT[fit]}]}>
      <Text style={[styles.label, {color: FIT_COLOR[fit]}]}>{label}</Text>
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
  label: {fontFamily: fonts.semibold, fontSize: 10.5},
});
