import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Icon } from '../../components/ui/Icon';
import { PhotoGalleryStrip } from '../../components/ui/PhotoGalleryStrip';
import { Tag } from '../../components/ui/Tag';
import { TextField } from '../../components/ui/TextField';
import { pickPhoto, takePhoto } from '../../services/mediaPicker';
import { fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import type {
  DpeGrade,
  Property,
  UpdatePropertyPayload,
} from '../../types/property';
import {
  COOWNERSHIP_PRESETS,
  DECISIVE_CRITERIA,
  DISTRICT_PRESETS,
  NEIGHBORHOOD_PRESETS,
  WORK_ITEMS,
  estimateWorkRange,
  formatEuro,
  parseVisitNotes,
  serializeVisitNotes,
  type HeatingType,
} from './visitNotesCodec';

type VisitSectionKey = 'capture' | 'works' | 'environment' | 'details';

const DPE_GRADES: readonly DpeGrade[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

const parseOptionalNumber = (raw: string): number | undefined => {
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');
  if (!normalized) {
    return undefined;
  }
  const value = Number(normalized);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
};

const toggleListItem = (list: string[], value: string): string[] =>
  list.includes(value) ? list.filter(item => item !== value) : [...list, value];

const appendPreset = (current: string, preset: string): string => {
  const trimmed = current.trim();
  if (!trimmed) {
    return preset;
  }
  if (trimmed.toLowerCase().includes(preset.toLowerCase())) {
    return current;
  }
  return `${trimmed}, ${preset}`;
};

export interface ActiveVisitEditorProps {
  property: Property;
  isSaving: boolean;
  isUploadingPhoto: boolean;
  onBack: () => void;
  onScrollToY?: (y: number) => void;
  onOpenFullDetail: (propertyId: string) => void;
  onSave: (
    data: UpdatePropertyPayload['data'],
    markAsVisited: boolean,
  ) => Promise<void>;
  onUploadPhoto: (file: {
    uri: string;
    mimeType: string;
    fileName: string;
  }) => Promise<void>;
}

/**
 * Vue "Visite en cours" compacte en 4 sections accordéon avec puces 1-tap :
 * 1) Photos & Points clés, 2) Travaux & Estimation, 3) Copro & Quartier,
 * 4) Infos du bien (toutes modifiables).
 */
export const ActiveVisitEditor = memo<ActiveVisitEditorProps>(
  ({
    property,
    isSaving,
    isUploadingPhoto,
    onBack,
    onScrollToY,
    onOpenFullDetail,
    onSave,
    onUploadPhoto,
  }) => {
    const colors = useThemeColors();
    const initialVisit = useMemo(
      () => parseVisitNotes(property.notes),
      [property.notes],
    );

    const [openSection, setOpenSection] = useState<VisitSectionKey>('capture');
    const [freeNotes, setFreeNotes] = useState(initialVisit.freeNotes);
    const [heating, setHeating] = useState<HeatingType>(initialVisit.heating);
    const [criteria, setCriteria] = useState<string[]>(initialVisit.criteria);
    const [selectedWorks, setSelectedWorks] = useState<string[]>(
      initialVisit.selectedWorks,
    );
    const [customWorkAmount, setCustomWorkAmount] = useState(
      initialVisit.customWorkAmount,
    );
    const [coOwnership, setCoOwnership] = useState(initialVisit.coOwnership);
    const [neighborhood, setNeighborhood] = useState(initialVisit.neighborhood);
    const [district, setDistrict] = useState(initialVisit.district);

    const [price, setPrice] = useState(
      typeof property.price === 'number' ? String(property.price) : '',
    );
    const [surface, setSurface] = useState(
      typeof property.surface === 'number' ? String(property.surface) : '',
    );
    const [rooms, setRooms] = useState(
      typeof property.rooms === 'number' ? String(property.rooms) : '',
    );
    const [dpe, setDpe] = useState<DpeGrade | undefined>(property.dpe);
    const [address, setAddress] = useState(property.address ?? '');
    const [postalCode, setPostalCode] = useState(property.postalCode ?? '');
    const [city, setCity] = useState(property.city ?? '');

    const isApartment = property.kind !== 'house';
    const numericSurface = parseOptionalNumber(surface);
    const numericPrice = parseOptionalNumber(price);

    const workEstimate = useMemo(
      () => estimateWorkRange(selectedWorks, numericSurface, customWorkAmount),
      [customWorkAmount, numericSurface, selectedWorks],
    );

    const cardStyle = useMemo<ViewStyle[]>(
      () => [
        styles.card,
        { backgroundColor: colors.papier, borderColor: colors.trait },
      ],
      [colors.papier, colors.trait],
    );
    const summaryBoxStyle = useMemo<ViewStyle[]>(
      () => [styles.summaryBox, { backgroundColor: colors.accentSoft }],
      [colors.accentSoft],
    );
    const titleStyle = useMemo<TextStyle[]>(
      () => [styles.title, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const sectionStyle = useMemo<TextStyle[]>(
      () => [styles.sectionTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const linkStyle = useMemo<TextStyle[]>(
      () => [styles.linkText, { color: colors.persienne }],
      [colors.persienne],
    );
    const labelStyle = useMemo<TextStyle[]>(
      () => [styles.fieldLabel, { color: colors.muted }],
      [colors.muted],
    );
    const estimateTextStyle = useMemo<TextStyle[]>(
      () => [styles.estimateText, { color: colors.persienne }],
      [colors.persienne],
    );

    const sectionYRef = useRef<Partial<Record<VisitSectionKey, number>>>({});
    const pendingScrollSectionRef = useRef<VisitSectionKey | null>(null);

    const handleSectionLayout = useCallback(
      (section: VisitSectionKey, y: number) => {
        sectionYRef.current[section] = y;
        if (pendingScrollSectionRef.current === section) {
          pendingScrollSectionRef.current = null;
          onScrollToY?.(Math.max(0, y - 8));
        }
      },
      [onScrollToY],
    );

    const toggleSection = useCallback(
      (section: VisitSectionKey) => {
        setOpenSection(prev => {
          const next = prev === section ? 'capture' : section;
          pendingScrollSectionRef.current = next;
          requestAnimationFrame(() => {
            if (pendingScrollSectionRef.current === next) {
              const knownY = sectionYRef.current[next];
              if (typeof knownY === 'number') {
                pendingScrollSectionRef.current = null;
                onScrollToY?.(Math.max(0, knownY - 8));
              }
            }
          });
          return next;
        });
      },
      [onScrollToY],
    );

    const buildPayload = useCallback(
      (markAsVisited: boolean): UpdatePropertyPayload['data'] => ({
        notes: serializeVisitNotes(
          {
            freeNotes,
            heating,
            criteria,
            selectedWorks,
            customWorkAmount,
            coOwnership,
            neighborhood,
            district,
          },
          numericSurface,
          isApartment,
        ),
        price: numericPrice,
        surface: numericSurface,
        rooms: parseOptionalNumber(rooms),
        dpe,
        address: address.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
        city: city.trim() || undefined,
        ...(markAsVisited ? { status: 'visited' } : {}),
      }),
      [
        address,
        city,
        coOwnership,
        criteria,
        customWorkAmount,
        district,
        dpe,
        freeNotes,
        heating,
        isApartment,
        neighborhood,
        numericPrice,
        numericSurface,
        postalCode,
        rooms,
        selectedWorks,
      ],
    );

    const handleTakePhoto = useCallback(async () => {
      const file = await takePhoto();
      if (file) {
        await onUploadPhoto(file);
      }
    }, [onUploadPhoto]);

    const handlePickPhoto = useCallback(async () => {
      const file = await pickPhoto();
      if (file) {
        await onUploadPhoto(file);
      }
    }, [onUploadPhoto]);

    const handleSaveDraft = useCallback(() => {
      onSave(buildPayload(false), false).catch(() => {});
    }, [buildPayload, onSave]);

    const handleCompleteVisit = useCallback(() => {
      onSave(buildPayload(true), true).catch(() => {});
    }, [buildPayload, onSave]);

    const captureBadge = `${property.photos.length} ph. · ${
      criteria.length + (heating !== 'unknown' ? 1 : 0)
    } pts`;
    const worksBadge =
      workEstimate.max > 0
        ? `${formatEuro(workEstimate.min)}–${formatEuro(workEstimate.max)}`
        : 'Aucun';
    const envCount =
      (isApartment && coOwnership.trim() ? 1 : 0) +
      (neighborhood.trim() ? 1 : 0) +
      (district.trim() ? 1 : 0);
    const detailsBadge = [
      typeof numericPrice === 'number' ? formatEuro(numericPrice) : null,
      typeof numericSurface === 'number' ? `${numericSurface} m²` : null,
      dpe ? `DPE ${dpe}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <View testID="active-visit-editor" style={styles.container}>
        <View style={styles.topBar}>
          <Button
            testID="visit-back-button"
            title="← Biens à visiter"
            variant="secondary"
            size="sm"
            onPress={onBack}
          />
          <Pressable
            testID="visit-full-detail-button"
            onPress={() => onOpenFullDetail(property.id)}
            accessibilityRole="button"
          >
            <Text style={linkStyle}>Fiche complète</Text>
          </Pressable>
        </View>

        <Text style={titleStyle}>{property.title}</Text>

        {/* 1. Photos & Points décisifs */}
        <View
          style={cardStyle}
          onLayout={e => handleSectionLayout('capture', e.nativeEvent.layout.y)}
        >
          <Pressable
            testID="visit-section-capture"
            onPress={() => toggleSection('capture')}
            accessibilityRole="button"
            accessibilityState={{ expanded: openSection === 'capture' }}
            style={styles.sectionHeader}
          >
            <Text style={sectionStyle}>Photos & Points clés</Text>
            <View style={styles.sectionHeaderRight}>
              <Tag label={captureBadge} />
              <View
                style={{
                  transform: [
                    { rotate: openSection === 'capture' ? '180deg' : '0deg' },
                  ],
                }}
              >
                <Icon name="expand" size={18} color={colors.muted} />
              </View>
            </View>
          </Pressable>

          {openSection === 'capture' ? (
            <View style={styles.sectionBody}>
              {property.photos.length > 0 ? (
                <View style={styles.gallery}>
                  <PhotoGalleryStrip photos={property.photos} />
                </View>
              ) : null}
              <View style={styles.row}>
                <Button
                  testID="visit-take-photo"
                  title="Photo"
                  variant="accent"
                  size="md"
                  loading={isUploadingPhoto}
                  onPress={handleTakePhoto}
                  style={styles.half}
                />
                <Button
                  testID="visit-pick-photo"
                  title="Galerie"
                  variant="secondary"
                  size="md"
                  loading={isUploadingPhoto}
                  onPress={handlePickPhoto}
                  style={styles.half}
                />
              </View>

              <Text style={[labelStyle, styles.fieldGap]}>Chauffage</Text>
              <View style={styles.chipsWrap}>
                <Chip
                  label="Chauffage central"
                  selected={heating === 'central'}
                  onPress={() =>
                    setHeating(prev =>
                      prev === 'central' ? 'unknown' : 'central',
                    )
                  }
                />
                <Chip
                  label="Chauffage individuel"
                  selected={heating === 'individual'}
                  onPress={() =>
                    setHeating(prev =>
                      prev === 'individual' ? 'unknown' : 'individual',
                    )
                  }
                />
              </View>

              <Text style={[labelStyle, styles.fieldGap]}>Points décisifs</Text>
              <View style={styles.chipsWrap}>
                {DECISIVE_CRITERIA.map(item => (
                  <Chip
                    key={item}
                    label={item}
                    selected={criteria.includes(item)}
                    onPress={() =>
                      setCriteria(prev => toggleListItem(prev, item))
                    }
                  />
                ))}
              </View>

              <View style={styles.fieldGap}>
                <TextField
                  testID="visit-notes-input"
                  label="Notes rapides"
                  multiline
                  placeholder="Luminosité, agencement, coup de cœur…"
                  value={freeNotes}
                  onChangeText={setFreeNotes}
                />
              </View>
            </View>
          ) : null}
        </View>

        {/* 2. Travaux & Estimation */}
        <View style={cardStyle}>
          <Pressable
            testID="visit-section-works"
            onPress={() => toggleSection('works')}
            accessibilityRole="button"
            accessibilityState={{ expanded: openSection === 'works' }}
            style={styles.sectionHeader}
          >
            <Text style={sectionStyle}>Travaux à prévoir</Text>
            <View style={styles.sectionHeaderRight}>
              <Tag label={worksBadge} />
              <View
                style={{
                  transform: [
                    { rotate: openSection === 'works' ? '180deg' : '0deg' },
                  ],
                }}
              >
                <Icon name="expand" size={18} color={colors.muted} />
              </View>
            </View>
          </Pressable>

          {openSection === 'works' ? (
            <View style={styles.sectionBody}>
              <View style={styles.chipsWrap}>
                {WORK_ITEMS.map(item => (
                  <Chip
                    key={item.id}
                    label={item.label}
                    selected={selectedWorks.includes(item.id)}
                    onPress={() =>
                      setSelectedWorks(prev => toggleListItem(prev, item.id))
                    }
                  />
                ))}
              </View>
              <View style={styles.fieldGap}>
                <TextField
                  testID="visit-custom-work-input"
                  label="Autre montant (€)"
                  keyboardType="numeric"
                  placeholder="Ex : 3500"
                  value={customWorkAmount}
                  onChangeText={setCustomWorkAmount}
                />
              </View>
              {workEstimate.max > 0 ? (
                <View testID="visit-work-estimate" style={summaryBoxStyle}>
                  <Text style={estimateTextStyle}>
                    Estimation : {formatEuro(workEstimate.min)} –{' '}
                    {formatEuro(workEstimate.max)}
                  </Text>
                  {typeof numericPrice === 'number' ? (
                    <Text style={labelStyle}>
                      Total (bien + travaux) :{' '}
                      {formatEuro(numericPrice + workEstimate.min)} –{' '}
                      {formatEuro(numericPrice + workEstimate.max)}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* 3. Copropriété, Voisinage & Quartier */}
        <View
          style={cardStyle}
          onLayout={e =>
            handleSectionLayout('environment', e.nativeEvent.layout.y)
          }
        >
          <Pressable
            testID="visit-section-environment"
            onPress={() => toggleSection('environment')}
            accessibilityRole="button"
            accessibilityState={{ expanded: openSection === 'environment' }}
            style={styles.sectionHeader}
          >
            <Text style={sectionStyle}>
              {isApartment
                ? 'Copropriété, Voisinage & Quartier'
                : 'Voisinage & Quartier'}
            </Text>
            <View style={styles.sectionHeaderRight}>
              <Tag
                label={envCount > 0 ? `${envCount} renseigné(s)` : 'À noter'}
              />
              <View
                style={{
                  transform: [
                    {
                      rotate: openSection === 'environment' ? '180deg' : '0deg',
                    },
                  ],
                }}
              >
                <Icon name="expand" size={18} color={colors.muted} />
              </View>
            </View>
          </Pressable>

          {openSection === 'environment' ? (
            <View style={styles.sectionBody}>
              {isApartment ? (
                <View style={styles.fieldGap}>
                  <Text style={labelStyle}>Copropriété</Text>
                  <View style={styles.chipsWrap}>
                    {COOWNERSHIP_PRESETS.map(preset => (
                      <Chip
                        key={preset}
                        label={preset}
                        selected={coOwnership.includes(preset)}
                        onPress={() =>
                          setCoOwnership(prev => appendPreset(prev, preset))
                        }
                      />
                    ))}
                  </View>
                  <View style={styles.compactField}>
                    <TextField
                      testID="visit-coownership-input"
                      label="Détails copropriété"
                      placeholder="Parties communes, travaux votés…"
                      value={coOwnership}
                      onChangeText={setCoOwnership}
                    />
                  </View>
                </View>
              ) : null}

              <View style={styles.fieldGap}>
                <Text style={labelStyle}>Voisinage</Text>
                <View style={styles.chipsWrap}>
                  {NEIGHBORHOOD_PRESETS.map(preset => (
                    <Chip
                      key={preset}
                      label={preset}
                      selected={neighborhood.includes(preset)}
                      onPress={() =>
                        setNeighborhood(prev => appendPreset(prev, preset))
                      }
                    />
                  ))}
                </View>
                <View style={styles.compactField}>
                  <TextField
                    testID="visit-neighborhood-input"
                    label="Détails voisinage"
                    placeholder="Calme, bruit, vis-à-vis…"
                    value={neighborhood}
                    onChangeText={setNeighborhood}
                  />
                </View>
              </View>

              <View style={styles.fieldGap}>
                <Text style={labelStyle}>Quartier</Text>
                <View style={styles.chipsWrap}>
                  {DISTRICT_PRESETS.map(preset => (
                    <Chip
                      key={preset}
                      label={preset}
                      selected={district.includes(preset)}
                      onPress={() =>
                        setDistrict(prev => appendPreset(prev, preset))
                      }
                    />
                  ))}
                </View>
                <View style={styles.compactField}>
                  <TextField
                    testID="visit-district-input"
                    label="Détails quartier"
                    placeholder="Transports, commerces, écoles…"
                    value={district}
                    onChangeText={setDistrict}
                  />
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {/* 4. Vérifier / corriger toutes les infos du bien */}
        <View style={cardStyle}>
          <Pressable
            testID="visit-section-details"
            onPress={() => toggleSection('details')}
            accessibilityRole="button"
            accessibilityState={{ expanded: openSection === 'details' }}
            style={styles.sectionHeader}
          >
            <Text style={sectionStyle}>Infos du bien</Text>
            <View style={styles.sectionHeaderRight}>
              <Tag label={detailsBadge || 'À vérifier'} />
              <View
                style={{
                  transform: [
                    { rotate: openSection === 'details' ? '180deg' : '0deg' },
                  ],
                }}
              >
                <Icon name="expand" size={18} color={colors.muted} />
              </View>
            </View>
          </Pressable>

          {openSection === 'details' ? (
            <View style={styles.sectionBody}>
              <View style={styles.row}>
                <View style={styles.half}>
                  <TextField
                    testID="visit-price-input"
                    label="Prix (€)"
                    keyboardType="numeric"
                    value={price}
                    onChangeText={setPrice}
                  />
                </View>
                <View style={styles.half}>
                  <TextField
                    testID="visit-surface-input"
                    label="Surface (m²)"
                    keyboardType="numeric"
                    value={surface}
                    onChangeText={setSurface}
                  />
                </View>
              </View>
              <View style={[styles.row, styles.fieldGap]}>
                <View style={styles.half}>
                  <TextField
                    testID="visit-rooms-input"
                    label="Pièces"
                    keyboardType="numeric"
                    value={rooms}
                    onChangeText={setRooms}
                  />
                </View>
                <View style={styles.half}>
                  <TextField
                    testID="visit-postal-input"
                    label="Code postal"
                    keyboardType="numeric"
                    value={postalCode}
                    onChangeText={setPostalCode}
                  />
                </View>
              </View>
              <Text style={[labelStyle, styles.fieldGap]}>DPE</Text>
              <View style={styles.chipsWrap}>
                {DPE_GRADES.map(grade => (
                  <Chip
                    key={grade}
                    label={grade}
                    selected={dpe === grade}
                    onPress={() => setDpe(dpe === grade ? undefined : grade)}
                  />
                ))}
              </View>
              <View style={styles.fieldGap}>
                <TextField
                  testID="visit-address-input"
                  label="Adresse"
                  value={address}
                  onChangeText={setAddress}
                />
              </View>
              <View style={styles.fieldGap}>
                <TextField
                  testID="visit-city-input"
                  label="Ville"
                  value={city}
                  onChangeText={setCity}
                />
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.footerActions}>
          <Button
            testID="visit-save-draft"
            title="Enregistrer sans terminer"
            variant="secondary"
            size="md"
            block
            loading={isSaving}
            onPress={handleSaveDraft}
          />
          <Button
            testID="visit-complete-button"
            title="Terminer la visite"
            variant="accent"
            size="md"
            block
            loading={isSaving}
            onPress={handleCompleteVisit}
          />
        </View>
      </View>
    );
  },
);

ActiveVisitEditor.displayName = 'ActiveVisitEditor';

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.body,
    fontWeight: '700',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSize.screenTitleSm,
    fontWeight: '700',
  },
  card: {
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: 18,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionHeader: {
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
  sectionBody: {
    marginTop: spacing.sm,
  },
  fieldGap: {
    marginTop: spacing.sm,
  },
  compactField: {
    marginTop: 6,
  },
  fieldLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.caption,
    fontWeight: '700',
  },
  gallery: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  summaryBox: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: 12,
    gap: 4,
  },
  estimateText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.body,
    fontWeight: '700',
  },
  footerActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
