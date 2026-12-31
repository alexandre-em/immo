import React, {
  memo,
  useContext,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableStateCallbackType,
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
import { FLOATING_TAB_BAR_CLEARANCE } from '../../components/ui/FloatingTabBar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchPropertiesThunk,
  selectAllProperties,
  selectIsPropertyRequestPending,
  selectProperty,
  updatePropertyThunk,
  uploadPropertyPhotoThunk,
} from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import type { Property, UpdatePropertyPayload } from '../../types/property';
import { ActiveVisitEditor } from './ActiveVisitEditor';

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

const getMissingHints = (property: Property): string => {
  const missing: string[] = [];
  if (property.photos.length === 0) {
    missing.push('Photos');
  }
  if (typeof property.surface !== 'number') {
    missing.push('Surface');
  }
  if (!property.dpe) {
    missing.push('DPE');
  }
  if (!property.notes?.trim()) {
    missing.push('Notes');
  }
  return missing.length > 0
    ? `À compléter : ${missing.join(' · ')}`
    : 'Prêt — touchez pour vérifier ou modifier';
};

export type VisitScreenProps = Partial<MainTabScreenProps<'visit'>>;

/**
 * Écran "Mode visite" : liste les biens à visiter (`to_visit`) et ouvre un flux
 * terrain compact (accordéon + puces 1-tap) au clic sur un bien.
 */
export const VisitScreen = memo<VisitScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const keyboardHeight = useKeyboardHeight();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const handleScrollToY = useCallback((y: number) => {
    scrollViewRef.current?.scrollTo({ y, animated: true });
  }, []);
  const dispatch = useAppDispatch();
  const properties = useAppSelector(selectAllProperties);
  const isUpdating = useAppSelector(state =>
    selectIsPropertyRequestPending(state, 'update'),
  );
  const isUploadingPhoto = useAppSelector(state =>
    selectIsPropertyRequestPending(state, 'uploadPhoto'),
  );
  const isRefreshing = useAppSelector(state =>
    selectIsPropertyRequestPending(state, 'fetchAll'),
  );

  const [activeVisitId, setActiveVisitId] = useState<string | null>(null);

  const toVisitProperties = useMemo(
    () => properties.filter(p => p.status === 'to_visit'),
    [properties],
  );

  const activeProperty = useMemo(
    () =>
      activeVisitId
        ? properties.find(p => p.id === activeVisitId) ?? null
        : null,
    [activeVisitId, properties],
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
  const hintStyle = useMemo<TextStyle[]>(
    () => [styles.hintText, { color: colors.persienne }],
    [colors.persienne],
  );

  const handleOpenProperty = useCallback(
    (propertyId: string) => {
      dispatch(selectProperty(propertyId));
      navigation?.navigate('PropertyDetail', { propertyId });
    },
    [dispatch, navigation],
  );

  const handleSaveVisit = useCallback(
    async (data: UpdatePropertyPayload['data'], markAsVisited: boolean) => {
      if (!activeProperty) {
        return;
      }
      const result = await dispatch(
        updatePropertyThunk({
          propertyId: activeProperty.id,
          data,
        }),
      );
      if (updatePropertyThunk.fulfilled.match(result) && markAsVisited) {
        setActiveVisitId(null);
      }
    },
    [activeProperty, dispatch],
  );

  const handleUploadPhoto = useCallback(
    async (file: { uri: string; mimeType: string; fileName: string }) => {
      if (!activeProperty) {
        return;
      }
      await dispatch(
        uploadPropertyPhotoThunk({
          propertyId: activeProperty.id,
          fileUri: file.uri,
          mimeType: file.mimeType,
          fileName: file.fileName,
        }),
      );
    },
    [activeProperty, dispatch],
  );

  const handleRefresh = useCallback(() => {
    dispatch(fetchPropertiesThunk());
  }, [dispatch]);

  const handleAddProperty = useCallback(() => {
    navigation?.navigate('AddProperty');
  }, [navigation]);

  const pressableCardStyle = useCallback(
    ({ pressed }: PressableStateCallbackType) => [
      ...cardStyle,
      pressed && styles.cardPressed,
    ],
    [cardStyle],
  );

  return (
    <SafeAreaView testID="screen-visit" edges={['top']} style={containerStyle}>
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom:
              FLOATING_TAB_BAR_CLEARANCE + bottomInset + keyboardHeight,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {activeProperty ? (
          <ActiveVisitEditor
            key={activeProperty.id}
            property={activeProperty}
            isSaving={isUpdating}
            isUploadingPhoto={isUploadingPhoto}
            onBack={() => setActiveVisitId(null)}
            onScrollToY={handleScrollToY}
            onOpenFullDetail={handleOpenProperty}
            onSave={handleSaveVisit}
            onUploadPhoto={handleUploadPhoto}
          />
        ) : (
          <>
            <ScreenHeader
              testID="visit-header"
              title="Mode visite"
              subtitle="Touchez un bien pour noter, photographier et vérifier ses infos"
              rightAction={
                <Tag label={`${toVisitProperties.length} à visiter`} />
              }
              style={styles.header}
            />
            <AdBannerSlot />

            {toVisitProperties.length === 0 ? (
              <View testID="visit-empty-card" style={cardStyle}>
                <Text style={titleStyle}>Aucun bien à visiter</Text>
                <Text style={metaStyle}>
                  Ajoutez un bien au statut « À visiter » pour préparer vos
                  photos, notes terrain et vérifications sur place.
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
                {toVisitProperties.map(property => {
                  const visitDate = formatVisitDate(property.nextVisitAt);
                  return (
                    <Pressable
                      key={property.id}
                      testID={`visit-card-${property.id}`}
                      accessibilityRole="button"
                      onPress={() => setActiveVisitId(property.id)}
                      style={pressableCardStyle}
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
                      <Text style={hintStyle}>{getMissingHints(property)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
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
  cardPressed: {
    opacity: 0.9,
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
  hintText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.caption,
    fontWeight: '700',
    marginTop: 8,
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
