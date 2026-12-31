import React, { memo, useCallback } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { ColorTokens, fonts, fontSize, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, type IconName } from '../Icon';

export type DoorFilterStage =
  | 'to_visit'
  | 'visited'
  | 'negotiating'
  | 'offered';

export interface DoorFilterCounts {
  to_visit: number;
  visited: number;
  negotiating: number;
  offered: number;
}

export interface DoorFilterBarProps {
  /** Nombre de biens pour chacune des 4 étapes du parcours */
  counts: DoorFilterCounts;
  /** Étape actuellement sélectionnée pour filtrer la liste (null = tout afficher) */
  selectedStage?: DoorFilterStage | null;
  /** Callback déclenché au clic sur une étape (re-cliquer sur l'étape active la désélectionne) */
  onSelectStage?: (stage: DoorFilterStage | null) => void;
  /** Style additionnel du conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

interface StageConfig {
  stage: DoorFilterStage;
  label: string;
  icon: IconName;
  getColor: (colors: ColorTokens) => string;
}

const STAGES: StageConfig[] = [
  {
    stage: 'to_visit',
    label: 'À visiter',
    icon: 'pending',
    getColor: colors => colors.ocre,
  },
  {
    stage: 'visited',
    label: 'Visité',
    icon: 'visit',
    getColor: colors => colors.persienne,
  },
  {
    stage: 'negotiating',
    label: 'Négociation',
    icon: 'compare',
    getColor: colors => colors.bleu,
  },
  {
    stage: 'offered',
    label: 'Offre',
    icon: 'properties',
    getColor: colors => colors.safranDeep,
  },
];

/**
 * DoorFilterBar V2 — Carnet Immo
 * Barre compacte à 4 pilules représentant les étapes du parcours d'achat.
 */
export const DoorFilterBar = memo(function DoorFilterBar({
  counts,
  selectedStage = null,
  onSelectStage,
  style,
  testID,
}: DoorFilterBarProps) {
  const colors = useThemeColors();

  const handleSelectStage = useCallback(
    (stage: DoorFilterStage) => {
      if (!onSelectStage) {
        return;
      }
      onSelectStage(selectedStage === stage ? null : stage);
    },
    [onSelectStage, selectedStage],
  );

  return (
    <View
      testID={testID ?? 'door-filter-bar'}
      style={[styles.container, style]}
    >
      {STAGES.map(({ stage, label, icon, getColor }) => {
        const count = counts[stage] ?? 0;
        const isSelected = selectedStage === stage;
        const stageColor = getColor(colors);
        const countColor = isSelected
          ? colors.papier
          : count === 0
          ? colors.muted
          : colors.ardoise;
        const labelColor = isSelected ? colors.persienne : colors.muted;

        return (
          <Pressable
            key={stage}
            testID={`door-filter-col-${stage}`}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${count}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => handleSelectStage(stage)}
            style={({ pressed }) => [styles.column, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: isSelected
                    ? colors.persienne
                    : colors.papier,
                  borderColor: isSelected ? colors.persienne : colors.trait,
                },
              ]}
            >
              <Icon
                name={icon}
                size={15}
                color={isSelected ? colors.papier : stageColor}
              />
              <Text
                testID={`door-filter-count-${stage}`}
                style={[styles.count, { color: countColor }]}
              >
                {count}
              </Text>
            </View>
            <Text
              testID={`door-filter-label-${stage}`}
              numberOfLines={1}
              style={[
                styles.label,
                { color: labelColor },
                isSelected && styles.labelSelected,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4,
    gap: 8,
  },
  column: {
    flex: 1,
    alignItems: 'center',
  },
  pill: {
    width: '100%',
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  count: {
    fontFamily: fonts.display,
    fontSize: fontSize.body,
    fontWeight: '700',
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 11,
    marginTop: 4,
  },
  labelSelected: {
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
