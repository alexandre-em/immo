import React, {
  useContext,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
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
import { AdBannerSlot } from '../../components/ui/AdBannerSlot';
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight';

import { Button } from '../../components/ui/Button';
import {
  DocumentRow,
  type DocumentRowStatus,
} from '../../components/ui/DocumentRow';
import { PhotoGalleryStrip } from '../../components/ui/PhotoGalleryStrip';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import { TextField } from '../../components/ui/TextField';
import type { RootStackScreenProps } from '../../navigation/types';
import { pickDocument, pickPhoto } from '../../services/mediaPicker';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchDvfMarketThunk,
  selectDvfMarketSummary,
} from '../../store/slices/marketSlice';
import {
  addPropertyTagThunk,
  deletePropertyThunk,
  removePropertyTagThunk,
  selectIsPropertyRequestPending,
  selectPropertiesState,
  selectPropertyById,
  updatePropertyThunk,
  uploadPropertyDocumentThunk,
  uploadPropertyPhotoThunk,
} from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import type { PropertyStatus } from '../../types/property';

const STATUS_LABELS: Record<PropertyStatus, string> = {
  to_visit: 'À visiter',
  visited: 'Visité',
  negotiating: 'En négo',
  abandoned: 'Abandonné',
};

const DEFAULT_CHECKLIST = [
  { category: 'energy', label: 'DPE' },
  { category: 'tax', label: 'Taxe foncière' },
  { category: 'condo', label: "PV d'AG (3 derniers)" },
  { category: 'condo', label: 'Charges de copropriété' },
] as const;

const formatPrice = (price?: number): string =>
  typeof price === 'number'
    ? `${price.toLocaleString('fr-FR')} €`
    : 'Prix non renseigné';

export type PropertyDetailScreenProps = Partial<
  RootStackScreenProps<'PropertyDetail'>
>;

/**
 * Écran "Fiche du bien" (couche 2 : visite terrain, notes, tags et checklist documents).
 */
export const PropertyDetailScreen = memo<PropertyDetailScreenProps>(
  ({ navigation, route }) => {
    const colors = useThemeColors();
    const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
    const keyboardHeight = useKeyboardHeight();
    const dispatch = useAppDispatch();
    const propertyId = route?.params?.propertyId;
    const property = useAppSelector(state =>
      propertyId ? selectPropertyById(state, propertyId) : undefined,
    );
    const isUpdating = useAppSelector(state =>
      selectIsPropertyRequestPending(state, 'update'),
    );
    const isUploadingPhoto = useAppSelector(state =>
      selectIsPropertyRequestPending(state, 'uploadPhoto'),
    );
    const isRemoving = useAppSelector(state =>
      selectIsPropertyRequestPending(state, 'remove'),
    );
    const propertiesRequests = useAppSelector(
      state => selectPropertiesState(state).requests,
    );
    const actionError =
      propertiesRequests.uploadPhoto.error ??
      propertiesRequests.uploadDocument.error ??
      propertiesRequests.remove.error ??
      propertiesRequests.update.error;

    const dvfSummary = useAppSelector(state =>
      selectDvfMarketSummary(
        state,
        property?.latitude,
        property?.longitude,
        property?.kind,
      ),
    );
    const [notes, setNotes] = useState(property?.notes ?? '');
    const [newTag, setNewTag] = useState('');
    const [notesSavedFeedback, setNotesSavedFeedback] = useState(false);

    useEffect(() => {
      setNotes(property?.notes ?? '');
    }, [property?.id, property?.notes]);

    useEffect(() => {
      if (
        typeof property?.latitude === 'number' &&
        typeof property?.longitude === 'number'
      ) {
        dispatch(
          fetchDvfMarketThunk({
            latitude: property.latitude,
            longitude: property.longitude,
            kind: property.kind,
          }),
        );
      }
    }, [dispatch, property?.kind, property?.latitude, property?.longitude]);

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
    const feedbackStyle = useMemo<TextStyle[]>(
      () => [styles.feedbackText, { color: colors.persienne }],
      [colors.persienne],
    );
    const errorStyle = useMemo<TextStyle[]>(
      () => [styles.feedbackText, { color: colors.brique }],
      [colors.brique],
    );

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    const handleOpenNegotiation = useCallback(() => {
      if (propertyId) {
        navigation?.navigate('Negotiation', { propertyId });
      }
    }, [navigation, propertyId]);

    const handleArchiveProperty = useCallback(async () => {
      if (!propertyId) {
        return;
      }
      const result = await dispatch(
        updatePropertyThunk({
          propertyId,
          data: { status: 'abandoned' },
        }),
      );
      if (updatePropertyThunk.fulfilled.match(result)) {
        navigation?.goBack();
      }
    }, [dispatch, navigation, propertyId]);

    const handleDeleteProperty = useCallback(async () => {
      if (!propertyId) {
        return;
      }
      const result = await dispatch(deletePropertyThunk(propertyId));
      if (deletePropertyThunk.fulfilled.match(result)) {
        navigation?.goBack();
      }
    }, [dispatch, navigation, propertyId]);

    const handleSaveNotes = useCallback(async () => {
      if (!propertyId) {
        return;
      }
      setNotesSavedFeedback(false);
      const result = await dispatch(
        updatePropertyThunk({
          propertyId,
          data: { notes: notes.trim() },
        }),
      );
      if (updatePropertyThunk.fulfilled.match(result)) {
        setNotesSavedFeedback(true);
      }
    }, [dispatch, notes, propertyId]);

    const handleAddTag = useCallback(async () => {
      const trimmed = newTag.trim();
      if (!propertyId || !trimmed) {
        return;
      }
      const result = await dispatch(
        addPropertyTagThunk({ propertyId, tag: trimmed }),
      );
      if (addPropertyTagThunk.fulfilled.match(result)) {
        setNewTag('');
      }
    }, [dispatch, newTag, propertyId]);

    const handleRemoveTag = useCallback(
      (tag: string) => {
        if (propertyId) {
          dispatch(removePropertyTagThunk({ propertyId, tag }));
        }
      },
      [dispatch, propertyId],
    );

    const handleAddPhoto = useCallback(async () => {
      if (!propertyId) {
        return;
      }
      const picked = await pickPhoto();
      if (!picked) {
        return;
      }
      await dispatch(
        uploadPropertyPhotoThunk({
          propertyId,
          fileUri: picked.uri,
          mimeType: picked.mimeType,
          fileName: picked.fileName,
        }),
      );
    }, [dispatch, propertyId]);

    const handleImportDocument = useCallback(
      async (category: string, label: string) => {
        if (!propertyId) {
          return;
        }
        const picked = await pickDocument();
        if (!picked) {
          return;
        }
        await dispatch(
          uploadPropertyDocumentThunk({
            propertyId,
            category,
            label,
            fileUri: picked.uri,
            mimeType: picked.mimeType,
            fileName: picked.fileName,
          }),
        );
      },
      [dispatch, propertyId],
    );

    const metricsLine = [
      property?.surface ? `${property.surface} m²` : null,
      property?.rooms ? `${property.rooms} pièces` : null,
      property?.dpe ? `DPE ${property.dpe}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    const propertyPricePerSqm =
      typeof property?.price === 'number' &&
      typeof property?.surface === 'number' &&
      property.surface > 0
        ? Math.round(property.price / property.surface)
        : undefined;

    const addressLine = [property?.postalCode, property?.city]
      .filter(Boolean)
      .join(' ');

    return (
      <SafeAreaView
        testID="screen-property-detail"
        edges={['top']}
        style={containerStyle}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: spacing.xxl + bottomInset + keyboardHeight },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenHeader
            testID="property-detail-header"
            title={property?.title ?? 'Fiche du bien'}
            subtitle={addressLine || 'Résumé, documents et analyse'}
            onBack={handleBack}
            rightAction={
              <Tag label={STATUS_LABELS[property?.status ?? 'to_visit']} />
            }
            style={styles.header}
          />
          <AdBannerSlot />

          {actionError ? (
            <Text testID="property-detail-action-error" style={errorStyle}>
              {actionError}
            </Text>
          ) : null}

          <View testID="property-detail-summary-card" style={cardStyle}>
            <Text style={metaStyle}>Prix demandé</Text>
            <Text testID="property-detail-price" style={priceStyle}>
              {formatPrice(property?.price)}
            </Text>
            <Text testID="property-detail-metrics" style={metaStyle}>
              {metricsLine || 'Surface et pièces à compléter'}
            </Text>
            {dvfSummary ? (
              <Text testID="property-detail-dvf-summary" style={metaStyle}>
                {`Marché DVF${
                  dvfSummary.communeName ? ` (${dvfSummary.communeName})` : ''
                } : ${dvfSummary.medianPricePerSqm.toLocaleString(
                  'fr-FR',
                )} €/m²${
                  typeof propertyPricePerSqm === 'number'
                    ? ` · Bien : ${propertyPricePerSqm.toLocaleString(
                        'fr-FR',
                      )} €/m²`
                    : ''
                }`}
              </Text>
            ) : null}
          </View>

          <View testID="property-detail-visit-card" style={cardStyle}>
            <Text style={titleStyle}>Visite terrain & notes</Text>
            <Text style={metaStyle}>
              {property
                ? `${property.photos.length} photo(s) enregistrée(s)`
                : 'Aucune donnée locale chargée'}
            </Text>
            <Button
              testID="property-detail-add-photo-button"
              title="Ajouter une photo"
              variant="secondary"
              size="md"
              block
              loading={isUploadingPhoto}
              disabled={!propertyId}
              onPress={handleAddPhoto}
              style={styles.actionButton}
            />
            {property && property.photos.length > 0 ? (
              <PhotoGalleryStrip
                testID="property-detail-photo-gallery"
                photos={property.photos}
              />
            ) : null}
            <TextField
              testID="property-detail-notes-input"
              label="Notes de visite"
              optional
              multiline
              placeholder="Ex : Luminosité sud, rue calme, chaudière récente..."
              value={notes}
              onChangeText={value => {
                setNotes(value);
                setNotesSavedFeedback(false);
              }}
              containerStyle={styles.fieldSpacing}
            />
            {notesSavedFeedback ? (
              <Text testID="property-detail-notes-saved" style={feedbackStyle}>
                Notes enregistrées.
              </Text>
            ) : null}
            <Button
              testID="property-detail-save-notes-button"
              title="Enregistrer les notes"
              variant="secondary"
              size="md"
              block
              loading={isUpdating}
              disabled={!propertyId}
              onPress={handleSaveNotes}
              style={styles.actionButton}
            />

            <View style={styles.tagInputRow}>
              <TextField
                testID="property-detail-tag-input"
                label="Points forts / vigilance"
                optional
                placeholder="Ex : Balcon sud, Travaux toiture"
                value={newTag}
                onChangeText={setNewTag}
                containerStyle={styles.tagField}
              />
              <Button
                testID="property-detail-add-tag-button"
                title="Ajouter"
                variant="secondary"
                size="md"
                disabled={!propertyId || !newTag.trim()}
                onPress={handleAddTag}
                style={styles.tagAddButton}
              />
            </View>

            {property && property.tags.length > 0 ? (
              <View testID="property-detail-tags-list" style={styles.tagsWrap}>
                {property.tags.map(tag => (
                  <Tag
                    key={tag}
                    label={`${tag} ×`}
                    onPress={() => handleRemoveTag(tag)}
                  />
                ))}
              </View>
            ) : null}
          </View>

          <View testID="property-detail-documents-card" style={cardStyle}>
            <Text style={titleStyle}>Documents (optionnels)</Text>
            <Text style={metaStyle}>
              Ajoutez ce que vous avez : l’analyse reste possible même avec 0
              document.
            </Text>
            <View style={styles.docsList}>
              {DEFAULT_CHECKLIST.map((item, index) => {
                const isReceived = Boolean(
                  property?.documents.some(
                    doc =>
                      doc.category === item.category ||
                      doc.label.toLowerCase() === item.label.toLowerCase(),
                  ),
                );
                const status: DocumentRowStatus = isReceived
                  ? 'received'
                  : 'missing';
                return (
                  <DocumentRow
                    key={item.label}
                    testID={`property-detail-doc-${index}`}
                    title={item.label}
                    status={status}
                    onImport={
                      propertyId
                        ? () => handleImportDocument(item.category, item.label)
                        : undefined
                    }
                    showDivider={index < DEFAULT_CHECKLIST.length - 1}
                  />
                );
              })}
            </View>
          </View>

          <View testID="property-detail-actions-card" style={cardStyle}>
            <Text style={titleStyle}>Négociation</Text>
            <Text style={metaStyle}>
              Préparez votre offre et vos arguments à partir des éléments
              collectés.
            </Text>
            <Button
              testID="property-detail-negotiation-button"
              title="Ouvrir la négociation"
              variant="accent"
              size="md"
              block
              disabled={!propertyId}
              onPress={handleOpenNegotiation}
              style={styles.actionButton}
            />
          </View>

          <View testID="property-detail-manage-card" style={cardStyle}>
            <Text style={titleStyle}>Gestion du bien</Text>
            <Button
              testID="property-detail-archive-button"
              title="Archiver ce bien"
              variant="secondary"
              size="md"
              block
              loading={isUpdating}
              disabled={!propertyId || property?.status === 'abandoned'}
              onPress={handleArchiveProperty}
              style={styles.actionButton}
            />
            <Button
              testID="property-detail-delete-button"
              title="Supprimer ce bien"
              variant="secondary"
              size="md"
              block
              loading={isRemoving}
              disabled={!propertyId}
              onPress={handleDeleteProperty}
              style={styles.actionButton}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  },
);

PropertyDetailScreen.displayName = 'PropertyDetailScreen';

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
    marginTop: 6,
  },
  fieldSpacing: {
    marginTop: spacing.md,
  },
  feedbackText: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  actionButton: {
    marginTop: spacing.md,
  },
  tagInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  tagField: {
    flex: 1,
  },
  tagAddButton: {
    marginBottom: 2,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  docsList: {
    marginTop: spacing.sm,
  },
});
