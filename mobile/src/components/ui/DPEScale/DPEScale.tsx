import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { DpeGrade } from '../../../types/property';
import { DPEBadge, DPE_GRADES, DPEBadgeSize } from '../DPEBadge';

export interface DPEScaleProps {
  activeGrade?: DpeGrade;
  size?: DPEBadgeSize;
  style?: ViewStyle;
  testID?: string;
}

export function DPEScale({
  activeGrade,
  size = 'md',
  style,
  testID,
}: DPEScaleProps) {
  return (
    <View
      style={[styles.scaleContainer, style]}
      accessibilityRole="summary"
      accessibilityLabel={
        activeGrade
          ? `Échelle DPE, classe sélectionnée : ${activeGrade}`
          : 'Échelle DPE complète de A à G'
      }
      testID={testID}
    >
      {DPE_GRADES.map(grade => {
        const isCurrent = activeGrade ? grade === activeGrade : true;
        const badgeSize =
          isCurrent && activeGrade ? (size === 'sm' ? 'md' : 'lg') : size;
        return (
          <DPEBadge
            key={grade}
            grade={grade}
            size={badgeSize}
            isActive={isCurrent}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  scaleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
