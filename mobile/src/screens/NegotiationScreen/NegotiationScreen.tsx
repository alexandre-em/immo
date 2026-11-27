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

import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectPropertyById } from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

const formatPrice = (price?: number): string =>
  typeof price === 'number'
    ? `${price.toLocaleString('fr-FR')} €`
    : 'Prix non renseigné';

export type NegotiationScreenProps = Partial<
  RootStackScreenProps<'Negotiation'>
>;

/**
 * Écran "Négociation" (couche 1 : shell, en-tête et synthèse prix affiché).
 */
export const NegotiationScreen = memo<NegotiationScreenProps>(
  ({ navigation, route }) => {
    const colors = useThemeColors();
    const propertyId = route?.params?.propertyId;
    const property = useAppSelector(state =>
      propertyId ? selectPropertyById(state, propertyId) : undefined,
    );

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
    const priceStyle = useMemo<TextStyle[]>(
      () => [styles.priceValue, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const metaStyle = useMemo<TextStyle[]>(
      () => [styles.metaText, { color: colors.muted }],
      [colors.muted],
    );

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    return (
      <SafeAreaView
        testID="screen-negotiation"
        edges={['top']}
        style={containerStyle}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            testID="negotiation-header"
            title="Négociation"
            subtitle={property?.title ?? 'Estimation et arguments IA'}
            onBack={handleBack}
            rightAction={<Tag label="IA" />}
            style={styles.header}
          />

          <View testID="negotiation-price-card" style={cardStyle}>
            <Text style={metaStyle}>Prix affiché</Text>
            <Text testID="negotiation-asking-price" style={priceStyle}>
              {formatPrice(property?.price)}
            </Text>
            <Text style={metaStyle}>
              La fourchette cible s’appuiera sur les données DVF et les
              anomalies détectées lors de l’analyse IA.
            </Text>
          </View>

          <View testID="negotiation-arguments-card" style={cardStyle}>
            <Text style={titleStyle}>Arguments de négociation</Text>
            <Text style={metaStyle}>
              Les points de vigilance issus des photos, du DPE et des PV d’AG
              apparaîtront ici après l’audit du dossier.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  },
);

NegotiationScreen.displayName = 'NegotiationScreen';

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
  priceValue: {
    fontFamily: fonts.mono,
    fontSize: fontSize.screenTitle,
    fontWeight: '700',
    marginTop: 4,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
    marginTop: 6,
  },
});
