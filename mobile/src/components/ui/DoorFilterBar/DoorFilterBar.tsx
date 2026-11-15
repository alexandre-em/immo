import React, { memo, useCallback } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ColorTokens, fonts, fontSize, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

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
  angle: 0 | 30 | 60 | 90;
  getColor: (colors: ColorTokens) => string;
}

const STAGES: StageConfig[] = [
  {
    stage: 'to_visit',
    label: 'À visiter',
    angle: 0,
    getColor: colors => colors.ocre,
  },
  {
    stage: 'visited',
    label: 'Visité',
    angle: 30,
    getColor: colors => colors.persienne,
  },
  {
    stage: 'negotiating',
    label: 'Négociation',
    angle: 60,
    getColor: colors => colors.bleu,
  },
  {
    stage: 'offered',
    label: 'Offre',
    angle: 90,
    getColor: colors => colors.safranDeep,
  },
];

interface PlanDoorSvgProps {
  angle: 0 | 30 | 60 | 90;
  wallColor: string;
  doorColor: string;
}

const PlanDoorSvg = memo(
  ({ angle, wallColor, doorColor }: PlanDoorSvgProps) => {
    return (
      <Svg width="100%" height={42} viewBox="0 4 24 18" fill="none">
        {/* Segments de mur de part et d'autre de l'ouverture */}
        <Path d="M0 20H5M19 20H24" stroke={wallColor} strokeWidth={1.8} />

        {angle === 0 ? (
          <Path d="M5 20H19" stroke={doorColor} strokeWidth={1.8} />
        ) : null}

        {angle === 30 ? (
          <>
            <Path
              d="M5 20L17.1 13"
              stroke={doorColor}
              strokeWidth={1.7}
              strokeLinecap="round"
            />
            <Path
              d="M19 20A14 14 0 0 0 17.1 13"
              stroke={doorColor}
              strokeWidth={0.8}
              strokeDasharray="1.4 1.6"
            />
          </>
        ) : null}

        {angle === 60 ? (
          <>
            <Path
              d="M5 20L12 7.9"
              stroke={doorColor}
              strokeWidth={1.7}
              strokeLinecap="round"
            />
            <Path
              d="M19 20A14 14 0 0 0 12 7.9"
              stroke={doorColor}
              strokeWidth={0.8}
              strokeDasharray="1.4 1.6"
            />
          </>
        ) : null}

        {angle === 90 ? (
          <>
            <Path
              d="M5 20V6"
              stroke={doorColor}
              strokeWidth={1.7}
              strokeLinecap="round"
            />
            <Path
              d="M19 20A14 14 0 0 0 5 6"
              stroke={doorColor}
              strokeWidth={0.8}
              strokeDasharray="1.4 1.6"
            />
          </>
        ) : null}
      </Svg>
    );
  },
);

/**
 * DoorFilterBar V2 — Carnet Immo
 * Barre architecturale à 4 colonnes représentant l'avancement des biens via l'ouverture d'une porte en plan (0°, 30°, 60°, 90°).
 */
export function DoorFilterBar({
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
      {STAGES.map(({ stage, label, angle, getColor }) => {
        const count = counts[stage] ?? 0;
        const isSelected = selectedStage === stage;
        const stageColor = getColor(colors);
        const countColor = count === 0 ? colors.muted : colors.ardoise;
        const labelColor = isSelected ? stageColor : colors.muted;

        return (
          <Pressable
            key={stage}
            testID={`door-filter-col-${stage}`}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${count}`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => handleSelectStage(stage)}
            style={({ pressed }) => [
              styles.column,
              isSelected && {
                backgroundColor: colors.papier,
                borderColor: stageColor,
              },
              pressed && styles.pressed,
            ]}
          >
            <PlanDoorSvg
              angle={angle}
              wallColor={colors.ardoise}
              doorColor={stageColor}
            />
            <Text
              testID={`door-filter-count-${stage}`}
              style={[styles.count, { color: countColor }]}
            >
              {count}
            </Text>
            <Text
              testID={`door-filter-label-${stage}`}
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
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    gap: 4,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  count: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitleSm,
    fontWeight: '700',
    lineHeight: 22,
    marginTop: 8,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    marginTop: 2,
  },
  labelSelected: {
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
