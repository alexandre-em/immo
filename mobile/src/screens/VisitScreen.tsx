import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';

import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../navigation/types';
import { PhotoGrid } from '../components/PhotoGrid';
import { TagList } from '../components/TagList';
import { TagComposer } from '../components/TagComposer';
import { ChecklistPreview } from '../components/ChecklistPreview';

type Props = NativeStackScreenProps<RootStackParamList, 'Visit'>;

export function VisitScreen({ route }: Props) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { propertyId } = route.params;
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const property = useAppStore(s =>
    s.properties.find(p => p.id === propertyId),
  );
  const setNotes = useAppStore(s => s.setNotes);
  const addTag = useAppStore(s => s.addTag);
  const removeTag = useAppStore(s => s.removeTag);
  const addPhoto = useAppStore(s => s.addPhoto);
  const setStatus = useAppStore(s => s.setStatus);

  if (!property) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.missing}>Bien introuvable.</Text>
      </SafeAreaView>
    );
  }

  const requestedDocs = property.documents
    .filter(d => d.status !== 'received')
    .slice(0, 2);

  const handleAddPhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'mixed',
      selectionLimit: 0,
    });
    if (result.didCancel || !result.assets) return;
    result.assets.forEach(asset => {
      if (asset.uri) {
        addPhoto(property.id, asset.uri, asset.type ?? 'image/jpeg');
      }
    });
  };

  const handleVoiceNote = () => {
    // TODO: wire up real audio recording (e.g. react-native-audio-recorder-player).
    // Out of scope for v1 — this is a stub so the affordance is honest about its state.
    Alert.alert(
      'Bientôt disponible',
      "L'enregistrement de note vocale arrive dans une prochaine version.",
    );
  };

  const handleFinish = () => {
    setStatus(property.id, 'visited');
    navigation.replace('PropertyDetail', { propertyId: property.id });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
        <View>
          <Text style={styles.title}>Visite en cours</Text>
          <Text style={styles.subtitle}>{property.address}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Photos &amp; vidéos · {property.photos.length}
          </Text>
          <PhotoGrid photos={property.photos} onAdd={handleAddPhoto} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Note de visite</Text>
          <Pressable onPress={handleVoiceNote} style={styles.voiceButton}>
            <Text style={styles.voiceLabel}>● Enregistrer une note vocale</Text>
          </Pressable>
          <TextInput
            style={styles.textarea}
            multiline
            value={property.notes}
            onChangeText={text => setNotes(property.id, text)}
            placeholder="Vis-à-vis proche, cuisine récente, bruit rue le soir…"
            placeholderTextColor="#9AA1AC"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Points relevés</Text>
          <TagList
            tags={property.tags}
            onRemove={tagId => removeTag(property.id, tagId)}
          />
          <TagComposer
            onSubmit={(label, sentiment) =>
              addTag(property.id, label, sentiment)
            }
          />
        </View>

        {requestedDocs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>À demander sur place</Text>
            <ChecklistPreview documents={requestedDocs} />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable onPress={handleFinish} style={styles.finishButton}>
          <Text style={styles.finishLabel}>Terminer la visite</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    missing: {
      padding: spacing.xl,
      fontFamily: fonts.regular,
      color: colors.inkMuted,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.xl,
      paddingBottom: spacing.sm,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: radius.circle,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backGlyph: { fontSize: 20, color: colors.ink, marginTop: -2 },
    title: {
      fontFamily: fonts.displayExtraBold,
      fontSize: 19,
      color: colors.ink,
    },
    subtitle: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      color: colors.inkMuted,
    },
    content: { padding: spacing.xl, gap: spacing.xxl },
    section: { gap: spacing.sm },
    sectionLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.inkMuted,
      marginBottom: spacing.sm,
    },
    voiceButton: {
      alignSelf: 'flex-start',
      paddingVertical: 9,
      paddingHorizontal: 14,
      borderRadius: radius.pill,
      backgroundColor: colors.accentSoft,
      marginBottom: spacing.sm,
    },
    voiceLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12.5,
      color: colors.accentStrong,
    },
    textarea: {
      minHeight: 72,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 9,
      padding: 12,
      fontFamily: fonts.regular,
      fontSize: 13.5,
      color: colors.ink,
      backgroundColor: colors.surface,
      textAlignVertical: 'top',
    },
    footer: {
      padding: spacing.xl,
      borderTopWidth: 1,
      borderTopColor: colors.line,
      backgroundColor: colors.surface,
    },
    finishButton: {
      padding: 14,
      borderRadius: radius.md,
      backgroundColor: colors.accent,
      alignItems: 'center',
    },
    finishLabel: {
      color: colors.white,
      fontFamily: fonts.semibold,
      fontSize: 14.5,
    },
  });
