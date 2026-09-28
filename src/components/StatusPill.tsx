import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, fonts, radius} from '../theme/tokens';
import {PropertyStatus} from '../types/property';

const STATUS_LABEL: Record<PropertyStatus, string> = {
  a_visiter: 'À visiter',
  visite: 'Visité',
  negociation: 'En négociation',
  abandonne: 'Abandonné',
};

const STATUS_COLOR: Record<PropertyStatus, string> = {
  a_visiter: colors.warn,
  visite: colors.good,
  negociation: colors.premium,
  abandonne: colors.inkMuted,
};

export function StatusPill({status}: {status: PropertyStatus}) {
  const color = STATUS_COLOR[status];
  return (
    <View style={styles.row}>
      <View style={[styles.dot, {backgroundColor: color}]} />
      <Text style={[styles.label, {color}]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 6},
  dot: {width: 7, height: 7, borderRadius: radius.circle},
  label: {fontFamily: fonts.semibold, fontSize: 11.5},
});
