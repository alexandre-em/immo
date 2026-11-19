import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '../../components/ui/ScreenHeader';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../components/ui/SegmentedControl';
import { Tag } from '../../components/ui/Tag';
import type { RootStackScreenProps } from '../../navigation/types';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

export type AddPropertyKind = 'apartment' | 'house';

const PROPERTY_KIND_OPTIONS: SegmentOption<AddPropertyKind>[] = [
  { value: 'apartment', label: 'Appartement' },
  { value: 'house', label: 'Maison' },
];

export type AddPropertyScreenProps = Partial<
  RootStackScreenProps<'AddProperty'>
>;

/**
 * Écran "Ajouter un bien" (couche 1 : shell, en-tête et sélecteur du type de bien).
 */
export const AddPropertyScreen = memo<AddPropertyScreenProps>(
  ({ navigation }) => {
    const colors = useThemeColors();
    const [propertyKind, setPropertyKind] =
      useState<AddPropertyKind>('apartment');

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
    const sectionTitleStyle = useMemo<TextStyle[]>(
      () => [styles.sectionTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const descriptionStyle = useMemo<TextStyle[]>(
      () => [styles.description, { color: colors.muted }],
      [colors.muted],
    );

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    return (
      <SafeAreaView
        testID="screen-add-property"
        edges={['top']}
        style={containerStyle}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            testID="add-property-header"
            title="Ajouter un bien"
            subtitle="Nouvelle fiche en mode Achat"
            onBack={handleBack}
            rightAction={<Tag label="Achat" />}
            style={styles.header}
          />

          <View testID="add-property-type-card" style={cardStyle}>
            <Text style={sectionTitleStyle}>Type de bien</Text>
            <Text style={descriptionStyle}>
              La checklist de visite et de documents s’adapte automatiquement au
              type choisi.
            </Text>
            <View testID="add-property-type-control" style={styles.segmented}>
              <SegmentedControl
                value={propertyKind}
                onChange={setPropertyKind}
                options={PROPERTY_KIND_OPTIONS}
              />
            </View>
          </View>

          <View testID="add-property-checklist-hint" style={cardStyle}>
            <Text style={sectionTitleStyle}>
              {propertyKind === 'apartment'
                ? 'Checklist Appartement préparée'
                : 'Checklist Maison préparée'}
            </Text>
            <Text style={descriptionStyle}>
              {propertyKind === 'apartment'
                ? 'PV d’AG, charges de copropriété, DPE et taxe foncière seront prêts en option.'
                : 'DPE, taxe foncière, assainissement et diagnostics techniques seront prêts en option.'}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  },
);

AddPropertyScreen.displayName = 'AddPropertyScreen';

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
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
    marginTop: 6,
  },
  segmented: {
    marginTop: spacing.md,
  },
});
