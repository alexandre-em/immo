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

import { Button } from '../../components/ui/Button';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  selectAllProperties,
  selectProperty,
} from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

export type VisitScreenProps = Partial<MainTabScreenProps<'visit'>>;

/**
 * Écran "Mode visite" (couche 1 : shell, prochains biens à visiter et accès fiche terrain).
 */
export const VisitScreen = memo<VisitScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const dispatch = useAppDispatch();
  const properties = useAppSelector(selectAllProperties);

  const visitCandidates = useMemo(
    () =>
      properties.filter(p => p.status === 'to_visit' || Boolean(p.nextVisitAt)),
    [properties],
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
  const metaStyle = useMemo<TextStyle[]>(
    () => [styles.metaText, { color: colors.muted }],
    [colors.muted],
  );

  const handleOpenProperty = useCallback(
    (propertyId: string) => {
      dispatch(selectProperty(propertyId));
      navigation?.navigate('PropertyDetail', { propertyId });
    },
    [dispatch, navigation],
  );

  const handleAddProperty = useCallback(() => {
    navigation?.navigate('AddProperty');
  }, [navigation]);

  return (
    <SafeAreaView testID="screen-visit" edges={['top']} style={containerStyle}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          testID="visit-header"
          title="Mode visite"
          subtitle="Checklist et notes terrain"
          rightAction={<Tag label={`${visitCandidates.length} à visiter`} />}
          style={styles.header}
        />

        {visitCandidates.length === 0 ? (
          <View testID="visit-empty-card" style={cardStyle}>
            <Text style={titleStyle}>Aucune visite planifiée</Text>
            <Text style={metaStyle}>
              Ajoutez un bien à visiter pour préparer vos photos, vos notes
              terrain et vos points de vigilance.
            </Text>
            <Button
              testID="visit-add-button"
              title="Ajouter un bien"
              variant="accent"
              size="md"
              block
              onPress={handleAddProperty}
              style={styles.actionButton}
            />
          </View>
        ) : (
          <View testID="visit-list" style={styles.list}>
            {visitCandidates.map(property => (
              <View
                key={property.id}
                testID={`visit-card-${property.id}`}
                style={cardStyle}
              >
                <Text style={titleStyle}>{property.title}</Text>
                <Text style={metaStyle}>
                  {[property.postalCode, property.city]
                    .filter(Boolean)
                    .join(' ') || 'Adresse à préciser'}
                </Text>
                <Button
                  testID={`visit-open-${property.id}`}
                  title="Ouvrir la fiche visite"
                  variant="secondary"
                  size="md"
                  block
                  onPress={() => handleOpenProperty(property.id)}
                  style={styles.actionButton}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
});

VisitScreen.displayName = 'VisitScreen';

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  header: { paddingHorizontal: 0 },
  list: {
    gap: spacing.xs,
  },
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
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
    marginTop: 6,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
