import React, { memo, useCallback, useMemo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import {
  doorArc,
  fonts,
  fontSize,
  radius,
  type ColorTokens,
} from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { DoorStatus, type DoorStatusType } from '../DoorStatus';
import { KeyRankBadge } from '../KeyRankBadge';
import { PlaceholderImage } from '../PlaceholderImage';

export type TransactionTypeLabel = 'Achat' | 'Location';

export interface PropertyCardProps {
  /** Adresse ou titre principal du bien (ex: "12 rue des Lilas, Lyon 6e") */
  address: string;
  /** Sous-titre descriptif (ex: "Appartement · 3 pièces · 62 m²") */
  subtitle: string;
  /** Prix formaté (ex: "285 000 €") */
  price: string;
  /** Statut de visite / avancement (affiche la porte correspondante) */
  status: DoorStatusType;
  /** Rang optionnel dans le classement (affiche KeyRankBadge en haut à gauche de la photo) */
  rank?: number;
  /** URI optionnelle de la photo principale (affiche PlaceholderImage si absente) */
  imageUri?: string;
  /** Nombre de documents reçus (défaut: 0) */
  documentsReceived?: number;
  /** Nombre de documents en attente (défaut: 0) */
  documentsPending?: number;
  /** Nombre total de documents attendus (défaut: 7) */
  documentsTotal?: number;
  /** Type de transaction affiché dans la puce en bas à droite (défaut: "Achat") */
  transactionType?: TransactionTypeLabel;
  /** Callback optionnel au clic sur la carte */
  onPress?: () => void;
  /** Style additionnel sur le conteneur de la carte */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

type SegmentState = 'received' | 'pending' | 'missing';

interface DocumentSegmentProps {
  state: SegmentState;
  colors: ColorTokens;
  segmentTestID: string;
}

const DocumentSegment = memo<DocumentSegmentProps>(
  ({ state, colors, segmentTestID }) => {
    const segmentStyle = useMemo<StyleProp<ViewStyle>>(() => {
      if (state === 'received') {
        return [styles.segment, { backgroundColor: colors.persienne }];
      }
      if (state === 'pending') {
        return [styles.segment, { backgroundColor: colors.safran }];
      }
      return [styles.segment, { backgroundColor: colors.trait }];
    }, [colors.persienne, colors.safran, colors.trait, state]);

    return <View testID={segmentTestID} style={segmentStyle} />;
  },
);

DocumentSegment.displayName = 'DocumentSegment';

/**
 * Carnet Immo — Carte principale de bien V2 (Comp08Cartes.dc.html)
 * Forme signature "Arc de porte" (doorArc.card: 10 / 28 / 10 / 10),
 * vignette 96x96pt avec KeyRankBadge, DoorStatus et jauge de documents.
 */
export const PropertyCard = memo<PropertyCardProps>(
  ({
    address,
    subtitle,
    price,
    status,
    rank,
    imageUri,
    documentsReceived = 0,
    documentsPending = 0,
    documentsTotal = 7,
    transactionType = 'Achat',
    onPress,
    style,
    testID = 'property-card',
  }) => {
    const colors = useThemeColors();

    const safeTotal = Math.max(1, documentsTotal);
    const clampedReceived = Math.max(0, Math.min(safeTotal, documentsReceived));
    const clampedPending = Math.max(
      0,
      Math.min(safeTotal - clampedReceived, documentsPending),
    );

    const segments = useMemo<readonly SegmentState[]>(
      () =>
        Array.from({ length: safeTotal }, (_, index): SegmentState => {
          if (index < clampedReceived) {
            return 'received';
          }
          if (index < clampedReceived + clampedPending) {
            return 'pending';
          }
          return 'missing';
        }),
      [clampedPending, clampedReceived, safeTotal],
    );

    const cardBaseStyle = useMemo<StyleProp<ViewStyle>>(
      () => [
        styles.card,
        {
          backgroundColor: colors.papier,
          borderColor: colors.trait,
        },
        style,
      ],
      [colors.papier, colors.trait, style],
    );

    const pressableStyle = useCallback(
      ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
        cardBaseStyle,
        pressed && styles.pressed,
      ],
      [cardBaseStyle],
    );

    const addressStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.address, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const subtitleStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.subtitle, { color: colors.muted }],
      [colors.muted],
    );

    const priceStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.price, { color: colors.ardoise }],
      [colors.ardoise],
    );

    const footerStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.footer, { borderTopColor: colors.trait }],
      [colors.trait],
    );

    const docsCaptionStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.docsCaption, { color: colors.muted }],
      [colors.muted],
    );

    const pillStyle = useMemo<StyleProp<ViewStyle>>(
      () => [styles.pill, { borderColor: colors.muted }],
      [colors.muted],
    );

    const pillTextStyle = useMemo<StyleProp<TextStyle>>(
      () => [styles.pillText, { color: colors.muted }],
      [colors.muted],
    );

    const content = (
      <>
        <View style={styles.topRow}>
          <View style={styles.photoWrapper}>
            {imageUri ? (
              <Image
                testID={`${testID}-image`}
                source={{ uri: imageUri }}
                style={styles.photo}
                accessibilityLabel={address}
              />
            ) : (
              <PlaceholderImage
                testID={`${testID}-placeholder`}
                size="md"
                borderRadius={14}
              />
            )}
            {rank !== undefined ? (
              <KeyRankBadge
                testID={`${testID}-rank`}
                rank={rank}
                size="md"
                style={styles.rankBadge}
              />
            ) : null}
          </View>

          <View style={styles.infoColumn}>
            <Text
              testID={`${testID}-address`}
              numberOfLines={1}
              style={addressStyle}
            >
              {address}
            </Text>
            <Text
              testID={`${testID}-subtitle`}
              numberOfLines={1}
              style={subtitleStyle}
            >
              {subtitle}
            </Text>
            <Text testID={`${testID}-price`} style={priceStyle}>
              {price}
            </Text>
            <DoorStatus testID={`${testID}-status`} status={status} size="sm" />
          </View>
        </View>

        <View testID={`${testID}-footer`} style={footerStyle}>
          <Text style={docsCaptionStyle}>Documents</Text>
          <View testID={`${testID}-segments`} style={styles.segmentsRow}>
            {segments.map((segState, index) => (
              <DocumentSegment
                key={index}
                segmentTestID={`${testID}-segment-${index}`}
                state={segState}
                colors={colors}
              />
            ))}
          </View>
          <Text testID={`${testID}-docs-count`} style={docsCaptionStyle}>
            {`${clampedReceived}/${safeTotal}`}
          </Text>
          <View testID={`${testID}-transaction-pill`} style={pillStyle}>
            <Text style={pillTextStyle}>{transactionType}</Text>
          </View>
        </View>
      </>
    );

    if (onPress) {
      return (
        <Pressable
          testID={testID}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${address}, ${price}`}
          style={pressableStyle}
        >
          {content}
        </Pressable>
      );
    }

    return (
      <View testID={testID} style={cardBaseStyle}>
        {content}
      </View>
    );
  },
);

PropertyCard.displayName = 'PropertyCard';

const styles = StyleSheet.create({
  card: {
    paddingTop: 16,
    paddingRight: 18,
    paddingBottom: 16,
    paddingLeft: 16,
    borderWidth: 1,
    ...doorArc.card,
  },
  topRow: {
    flexDirection: 'row',
    gap: 16,
  },
  photoWrapper: {
    position: 'relative',
    width: 96,
    height: 96,
    flexShrink: 0,
  },
  photo: {
    width: 96,
    height: 96,
    borderRadius: 14,
  },
  rankBadge: {
    position: 'absolute',
    left: -6,
    top: -6,
    zIndex: 2,
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    gap: 5,
  },
  address: {
    fontFamily: fonts.displaySemi,
    fontSize: fontSize.sectionTitle,
    fontWeight: '600',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
  },
  price: {
    fontFamily: fonts.display,
    fontSize: fontSize.priceSm,
    fontWeight: '700',
    letterSpacing: -0.1,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  docsCaption: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
  },
  segmentsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 3,
  },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  pill: {
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: fonts.bodySemi,
    fontSize: fontSize.label,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
  },
});
