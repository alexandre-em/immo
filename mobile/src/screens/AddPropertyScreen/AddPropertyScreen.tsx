import React, { useContext, memo, useCallback, useMemo, useState } from 'react';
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
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight';

import { AddressAutocompleteField } from '../../components/ui/AddressAutocompleteField';
import { Button } from '../../components/ui/Button';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import {
  SegmentedControl,
  type SegmentOption,
} from '../../components/ui/SegmentedControl';
import { Tag } from '../../components/ui/Tag';
import { TextField } from '../../components/ui/TextField';
import type { RootStackScreenProps } from '../../navigation/types';
import type { AddressSuggestion } from '../../services/addressAutocomplete';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  createPropertyThunk,
  selectPropertiesState,
} from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import type { PropertyKind } from '../../types/property';

export type AddPropertyKind = PropertyKind;

const PROPERTY_KIND_OPTIONS: SegmentOption<AddPropertyKind>[] = [
  { value: 'apartment', label: 'Appartement' },
  { value: 'house', label: 'Maison' },
];

export type AddPropertyScreenProps = Partial<
  RootStackScreenProps<'AddProperty'>
>;

const parsePositiveNumber = (raw: string): number | undefined => {
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');
  if (!normalized) {
    return undefined;
  }
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 ? value : undefined;
};

/**
 * Écran "Ajouter un bien" (validation alignée sur CreatePropertyDto du backend).
 */
export const AddPropertyScreen = memo<AddPropertyScreenProps>(
  ({ navigation }) => {
    const colors = useThemeColors();
    const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
    const keyboardHeight = useKeyboardHeight();
    const dispatch = useAppDispatch();
    const createRequest = useAppSelector(
      state => selectPropertiesState(state).requests.create,
    );

    const [propertyKind, setPropertyKind] =
      useState<AddPropertyKind>('apartment');
    const [title, setTitle] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [city, setCity] = useState('');
    const [latitude, setLatitude] = useState<number | undefined>(undefined);
    const [longitude, setLongitude] = useState<number | undefined>(undefined);
    const [price, setPrice] = useState('');
    const [surface, setSurface] = useState('');
    const [rooms, setRooms] = useState('');
    const [titleError, setTitleError] = useState<string | undefined>(undefined);
    const [priceError, setPriceError] = useState<string | undefined>(undefined);
    const [surfaceError, setSurfaceError] = useState<string | undefined>(
      undefined,
    );
    const [roomsError, setRoomsError] = useState<string | undefined>(undefined);

    const isSubmitting = createRequest.status === 'pending';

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
    const gpsHintStyle = useMemo<TextStyle[]>(
      () => [styles.gpsHint, { color: colors.persienne }],
      [colors.persienne],
    );
    const errorStyle = useMemo<TextStyle[]>(
      () => [styles.errorText, { color: colors.brique }],
      [colors.brique],
    );

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    const handleTitleChange = useCallback((value: string) => {
      setTitle(value);
      setLatitude(undefined);
      setLongitude(undefined);
      if (value.trim()) {
        setTitleError(undefined);
      }
    }, []);

    const handleSelectAddress = useCallback((suggestion: AddressSuggestion) => {
      setTitle(suggestion.street);
      setPostalCode(suggestion.postalCode);
      setCity(suggestion.city);
      setLatitude(suggestion.latitude);
      setLongitude(suggestion.longitude);
      setTitleError(undefined);
    }, []);

    const handleSubmit = useCallback(async () => {
      const trimmedTitle = title.trim();
      const parsedPrice = parsePositiveNumber(price);
      const parsedSurface = parsePositiveNumber(surface);
      const parsedRoomsRaw = parsePositiveNumber(rooms);
      const parsedRooms =
        parsedRoomsRaw !== undefined ? Math.round(parsedRoomsRaw) : undefined;

      let hasError = false;
      if (!trimmedTitle) {
        setTitleError("L'adresse ou l'intitulé du bien est requis.");
        hasError = true;
      }
      if (parsedPrice === undefined) {
        setPriceError('Le prix demandé est requis (> 0).');
        hasError = true;
      }
      if (parsedSurface === undefined) {
        setSurfaceError('La surface est requise (> 0).');
        hasError = true;
      }
      if (parsedRooms === undefined || parsedRooms < 1) {
        setRoomsError('Le nombre de pièces est requis (min 1).');
        hasError = true;
      }
      if (hasError) {
        return;
      }

      const result = await dispatch(
        createPropertyThunk({
          title: trimmedTitle,
          address: trimmedTitle,
          kind: propertyKind,
          transaction: 'buy',
          postalCode: postalCode.trim() || undefined,
          city: city.trim() || undefined,
          latitude,
          longitude,
          price: parsedPrice,
          surface: parsedSurface,
          rooms: parsedRooms,
          status: 'to_visit',
        }),
      );

      if (createPropertyThunk.fulfilled.match(result)) {
        navigation?.goBack();
      }
    }, [
      city,
      dispatch,
      latitude,
      longitude,
      navigation,
      postalCode,
      price,
      propertyKind,
      rooms,
      surface,
      title,
    ]);

    return (
      <SafeAreaView
        testID="screen-add-property"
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

          <View testID="add-property-form-card" style={cardStyle}>
            <Text style={sectionTitleStyle}>Informations du bien</Text>
            <View style={styles.fields}>
              <AddressAutocompleteField
                testID="add-property-title-input"
                label="Adresse ou intitulé"
                placeholder="Ex : 14 rue de la Paix, Lyon"
                value={title}
                onChangeText={handleTitleChange}
                onSelectSuggestion={handleSelectAddress}
                error={titleError}
              />
              <View style={styles.rowFields}>
                <TextField
                  testID="add-property-postal-code-input"
                  label="Code postal"
                  optional
                  placeholder="69001"
                  keyboardType="numeric"
                  value={postalCode}
                  onChangeText={setPostalCode}
                  containerStyle={styles.halfField}
                />
                <TextField
                  testID="add-property-city-input"
                  label="Ville"
                  optional
                  placeholder="Ex : Lyon"
                  value={city}
                  onChangeText={setCity}
                  containerStyle={styles.halfField}
                />
              </View>
              {latitude !== undefined && longitude !== undefined ? (
                <Text testID="add-property-gps-hint" style={gpsHintStyle}>
                  Position GPS enregistrée ({latitude.toFixed(4)},{' '}
                  {longitude.toFixed(4)})
                </Text>
              ) : null}
              <TextField
                testID="add-property-price-input"
                label="Prix demandé"
                unit="€"
                placeholder="320000"
                keyboardType="numeric"
                value={price}
                onChangeText={value => {
                  setPrice(value);
                  if (parsePositiveNumber(value) !== undefined) {
                    setPriceError(undefined);
                  }
                }}
                error={priceError}
              />
              <View style={styles.rowFields}>
                <TextField
                  testID="add-property-surface-input"
                  label="Surface"
                  unit="m²"
                  placeholder="68"
                  keyboardType="numeric"
                  value={surface}
                  onChangeText={value => {
                    setSurface(value);
                    if (parsePositiveNumber(value) !== undefined) {
                      setSurfaceError(undefined);
                    }
                  }}
                  error={surfaceError}
                  containerStyle={styles.halfField}
                />
                <TextField
                  testID="add-property-rooms-input"
                  label="Pièces"
                  placeholder="3"
                  keyboardType="numeric"
                  value={rooms}
                  onChangeText={value => {
                    setRooms(value);
                    if (parsePositiveNumber(value) !== undefined) {
                      setRoomsError(undefined);
                    }
                  }}
                  error={roomsError}
                  containerStyle={styles.halfField}
                />
              </View>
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

          {createRequest.error ? (
            <Text testID="add-property-submit-error" style={errorStyle}>
              {createRequest.error}
            </Text>
          ) : null}

          <Button
            testID="add-property-submit-button"
            title="Enregistrer le bien"
            variant="accent"
            size="lg"
            block
            loading={isSubmitting}
            onPress={handleSubmit}
            style={styles.submitButton}
          />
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
  fields: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfField: {
    flex: 1,
  },
  gpsHint: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    fontWeight: '600',
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});
