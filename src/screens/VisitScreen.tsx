import React, {useState} from 'react';
import {Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackNavigationProp, NativeStackScreenProps} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import {launchImageLibrary} from 'react-native-image-picker';

import {colors, fonts, radius, spacing} from '../theme/tokens';
import {useAppStore} from '../store/useAppStore';
import {RootStackParamList} from '../navigation/types';
import {TagSentiment} from '../types/property';

type Props = NativeStackScreenProps<RootStackParamList, 'Visit'>;

export function VisitScreen({route}: Props) {
  const {propertyId} = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const property = useAppStore(s => s.properties.find(p => p.id === propertyId));
  const setNotes = useAppStore(s => s.setNotes);
  const addTag = useAppStore(s => s.addTag);
  const removeTag = useAppStore(s => s.removeTag);
  const addPhoto = useAppStore(s => s.addPhoto);
  const setStatus = useAppStore(s => s.setStatus);

  const [newTag, setNewTag] = useState('');
  const [newTagSentiment, setNewTagSentiment] = useState<TagSentiment>('positive');

  if (!property) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.missing}>Bien introuvable.</Text>
      </SafeAreaView>
    );
  }

  const requestedDocs = property.documents.filter(d => d.status !== 'received').slice(0, 2);

  const handleAddPhoto = async () => {
    const result = await launchImageLibrary({mediaType: 'mixed', selectionLimit: 0});
    if (result.didCancel || !result.assets) return;
    result.assets.forEach(asset => {
      if (asset.uri) addPhoto(property.id, asset.uri);
    });
  };

  const handleVoiceNote = () => {
    // TODO: wire up real audio recording (e.g. react-native-audio-recorder-player).
    // Out of scope for v1 — this is a stub so the affordance is honest about its state.
    Alert.alert('Bientôt disponible', "L'enregistrement de note vocale arrive dans une prochaine version.");
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    addTag(property.id, newTag.trim(), newTagSentiment);
    setNewTag('');
  };

  const handleFinish = () => {
    setStatus(property.id, 'visited');
    navigation.replace('PropertyDetail', {propertyId: property.id});
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
        <View>
          <Text style={styles.title}>Visite en cours</Text>
          <Text style={styles.subtitle}>{property.address}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <Text style={styles.sectionLabel}>Photos &amp; vidéos · {property.photos.length}</Text>
          <View style={styles.photoGrid}>
            {property.photos.map(uri => (
              <Image key={uri} source={{uri}} style={styles.photoTile} />
            ))}
            <Pressable accessibilityLabel="Ajouter photo ou vidéo" onPress={handleAddPhoto} style={styles.addTile}>
              <Text style={styles.addGlyph}>+</Text>
            </Pressable>
          </View>
        </View>

        <View>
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

        <View>
          <Text style={styles.sectionLabel}>Points relevés</Text>
          <View style={styles.tagWrap}>
            {property.tags.map(tag => (
              <Pressable
                key={tag.id}
                onPress={() => removeTag(property.id, tag.id)}
                style={[
                  styles.tag,
                  {backgroundColor: tag.sentiment === 'positive' ? colors.goodSoft : colors.criticalSoft},
                ]}>
                <Text
                  style={[
                    styles.tagLabel,
                    {color: tag.sentiment === 'positive' ? colors.good : colors.critical},
                  ]}>
                  {tag.sentiment === 'positive' ? '+ ' : '– '}
                  {tag.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.tagInputRow}>
            <TextInput
              style={styles.tagInput}
              value={newTag}
              onChangeText={setNewTag}
              placeholder="Ajouter un point"
              placeholderTextColor="#9AA1AC"
              onSubmitEditing={handleAddTag}
            />
            <Pressable
              onPress={() => setNewTagSentiment(s => (s === 'positive' ? 'negative' : 'positive'))}
              style={[
                styles.sentimentToggle,
                {backgroundColor: newTagSentiment === 'positive' ? colors.goodSoft : colors.criticalSoft},
              ]}>
              <Text
                style={{
                  color: newTagSentiment === 'positive' ? colors.good : colors.critical,
                  fontFamily: fonts.semibold,
                  fontSize: 13,
                }}>
                {newTagSentiment === 'positive' ? '+' : '–'}
              </Text>
            </Pressable>
            <Pressable onPress={handleAddTag} style={styles.tagAddButton}>
              <Text style={styles.tagAddLabel}>Ajouter</Text>
            </Pressable>
          </View>
        </View>

        {requestedDocs.length > 0 && (
          <View>
            <Text style={styles.sectionLabel}>À demander sur place</Text>
            <View style={styles.checklist}>
              {requestedDocs.map(doc => (
                <View key={doc.id} style={styles.checklistRow}>
                  <View style={styles.checklistBox} />
                  <Text style={styles.checklistLabel}>{doc.label}</Text>
                </View>
              ))}
            </View>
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

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  missing: {padding: spacing.xl, fontFamily: fonts.regular, color: colors.inkMuted},
  header: {flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.xl, paddingBottom: spacing.sm},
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
  backGlyph: {fontSize: 20, color: colors.ink, marginTop: -2},
  title: {fontFamily: fonts.displayExtraBold, fontSize: 19, color: colors.ink},
  subtitle: {fontFamily: fonts.regular, fontSize: 11.5, color: colors.inkMuted},
  content: {padding: spacing.xl, gap: spacing.xxl - 4},
  sectionLabel: {fontFamily: fonts.semibold, fontSize: 12, color: colors.inkMuted, marginBottom: spacing.sm},
  photoGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  photoTile: {width: '31%', aspectRatio: 1, borderRadius: radius.sm, backgroundColor: colors.surface2},
  addTile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addGlyph: {fontSize: 22, color: colors.inkMuted},
  voiceButton: {
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    marginBottom: spacing.sm,
  },
  voiceLabel: {fontFamily: fonts.semibold, fontSize: 12.5, color: colors.accentStrong},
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
  tagWrap: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm},
  tag: {paddingVertical: 6, paddingHorizontal: 11, borderRadius: 16},
  tagLabel: {fontFamily: fonts.semibold, fontSize: 12},
  tagInputRow: {flexDirection: 'row', gap: spacing.sm, alignItems: 'center'},
  tagInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 9,
    paddingVertical: 9,
    paddingHorizontal: 12,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  sentimentToggle: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagAddButton: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
  },
  tagAddLabel: {color: colors.white, fontFamily: fonts.semibold, fontSize: 12.5},
  checklist: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  checklistBox: {width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: colors.line},
  checklistLabel: {fontFamily: fonts.regular, fontSize: 13, color: colors.ink},
  footer: {padding: spacing.xl, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface},
  finishButton: {padding: 14, borderRadius: radius.md, backgroundColor: colors.accent, alignItems: 'center'},
  finishLabel: {color: colors.white, fontFamily: fonts.semibold, fontSize: 14.5},
});
