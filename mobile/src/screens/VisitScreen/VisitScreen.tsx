import React, { memo, useContext, useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  SafeAreaInsetsContext,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Button } from '../../components/ui/Button';
import { FLOATING_TAB_BAR_CLEARANCE } from '../../components/ui/FloatingTabBar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import { TextField } from '../../components/ui/TextField';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchPropertiesThunk,
  selectAllProperties,
  selectIsPropertyRequestPending,
  selectProperty,
  updatePropertyThunk,
} from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

const formatVisitDate = (isoDate?: string): string | null => {
  if (!isoDate) {
    return null;
  }
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) {
    return null;
  }
  return new Date(timestamp).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
};

export type VisitScreenProps = Partial<MainTabScreenProps<'visit'>>;

/**
 * Écran "Mode visite" (couche 2 : prise de note rapide terrain + date de visite).
 */
export const VisitScreen = memo<VisitScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const dispatch = useAppDispatch();
  const properties = useAppSelector(selectAllProperties);
  const isUpdating = useAppSelector(state =>
    selectIsPropertyRequestPending(state, 'update'),
  );
  const isRefreshing = useAppSelector(state =>
    selectIsPropertyRequestPending(state, 'fetchAll'),
  );

  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(
    null,
  );
  const [quickNote, setQuickNote] = useState('');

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

  const handleStartQuickNote = useCallback(
    (propertyId: string, existingNotes?: string) => {
      setEditingPropertyId(propertyId);
      setQuickNote(existingNotes ?? '');
    },
    [],
  );

  const handleSaveQuickNote = useCallback(async () => {
    if (!editingPropertyId) {
      return;
    }
    const result = await dispatch(
      updatePropertyThunk({
        propertyId: editingPropertyId,
        data: { notes: quickNote.trim() },
      }),
    );
    if (updatePropertyThunk.fulfilled.match(result)) {
      setEditingPropertyId(null);
      setQuickNote('');
    }
  }, [dispatch, editingPropertyId, quickNote]);

  const handleRefresh = useCallback(() => {
    dispatch(fetchPropertiesThunk());
  }, [dispatch]);

  const handleAddProperty = useCallback(() => {
    navigation?.navigate('AddProperty');
  }, [navigation]);

  return (
    <SafeAreaView testID="screen-visit" edges={['top']} style={containerStyle}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: FLOATING_TAB_BAR_CLEARANCE + bottomInset },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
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
            {visitCandidates.map(property => {
              const visitDate = formatVisitDate(property.nextVisitAt);
              const isEditing = editingPropertyId === property.id;
              return (
                <View
                  key={property.id}
                  testID={`visit-card-${property.id}`}
                  style={cardStyle}
                >
                  <View style={styles.cardHeader}>
                    <Text style={titleStyle}>{property.title}</Text>
                    {visitDate ? <Tag label={`RDV ${visitDate}`} /> : null}
                  </View>
                  <Text style={metaStyle}>
                    {[property.postalCode, property.city]
                      .filter(Boolean)
                      .join(' ') || 'Adresse à préciser'}
                  </Text>
                  <Text style={metaStyle}>
                    {property.photos.length} photo(s) · {property.tags.length}{' '}
                    tag(s)
                  </Text>

                  {isEditing ? (
                    <View style={styles.quickNoteBox}>
                      <TextField
                        testID={`visit-note-input-${property.id}`}
                        label="Note rapide de visite"
                        multiline
                        placeholder="Ex : Calme, double vitrage, refaire peinture..."
                        value={quickNote}
                        onChangeText={setQuickNote}
                      />
                      <Button
                        testID={`visit-note-save-${property.id}`}
                        title="Enregistrer la note"
                        variant="accent"
                        size="md"
                        block
                        loading={isUpdating}
                        onPress={handleSaveQuickNote}
                        style={styles.actionButton}
                      />
                    </View>
                  ) : (
                    <View style={styles.actionsRow}>
                      <Button
                        testID={`visit-note-toggle-${property.id}`}
                        title="Note rapide"
                        variant="secondary"
                        size="md"
                        onPress={() =>
                          handleStartQuickNote(property.id, property.notes)
                        }
                        style={styles.halfAction}
                      />
                      <Button
                        testID={`visit-open-${property.id}`}
                        title="Fiche visite"
                        variant="secondary"
                        size="md"
                        onPress={() => handleOpenProperty(property.id)}
                        style={styles.halfAction}
                      />
                    </View>
                  )}
                </View>
              );
            })}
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    flexShrink: 1,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
    marginTop: 6,
  },
  quickNoteBox: {
    marginTop: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  halfAction: {
    flex: 1,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
