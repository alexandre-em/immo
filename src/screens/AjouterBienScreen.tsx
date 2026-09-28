import React, {useState} from 'react';
import {Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';

import {colors, fonts, radius, spacing} from '../theme/tokens';
import {useAppStore} from '../store/useAppStore';
import {SegmentedControl} from '../components/SegmentedControl';
import {RootStackParamList} from '../navigation/types';
import {PropertyKind, TransactionType} from '../types/property';

export function AjouterBienScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const addProperty = useAppStore(s => s.addProperty);

  const [transaction, setTransaction] = useState<TransactionType>('achat');
  const [kind, setKind] = useState<PropertyKind>('appartement');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [surface, setSurface] = useState('');
  const [rooms, setRooms] = useState('');
  const [contact, setContact] = useState('');

  const docCount = kind === 'appartement' ? 7 : 5;

  const handleSubmit = () => {
    const priceValue = Number(price.replace(/[^0-9]/g, ''));
    const surfaceValue = Number(surface.replace(/[^0-9]/g, ''));
    const roomsValue = Number(rooms.replace(/[^0-9]/g, '')) || 1;

    if (!address.trim() || !priceValue || !surfaceValue) {
      Alert.alert('Champs manquants', 'Adresse, prix et surface sont nécessaires.');
      return;
    }

    const property = addProperty({
      address: address.trim(),
      kind,
      transaction,
      price: priceValue,
      surface: surfaceValue,
      rooms: roomsValue,
      contact: contact.trim() || undefined,
    });

    navigation.replace('Visite', {propertyId: property.id});
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Nouveau bien</Text>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={styles.label}>Transaction</Text>
          <SegmentedControl
            value={transaction}
            onChange={setTransaction}
            options={[
              {value: 'achat', label: 'Achat'},
              {value: 'location', label: 'Location'},
            ]}
          />
        </View>

        <View>
          <Text style={styles.label}>Type de bien</Text>
          <SegmentedControl
            value={kind}
            onChange={setKind}
            options={[
              {value: 'appartement', label: 'Appartement'},
              {value: 'maison', label: 'Maison'},
            ]}
          />
        </View>

        <View>
          <Text style={styles.label}>Adresse</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="12 rue des Lilas, Lyon 6e"
            placeholderTextColor="#9AA1AC"
          />
        </View>

        <View style={styles.row}>
          <View style={{flex: 1}}>
            <Text style={styles.label}>{transaction === 'achat' ? 'Prix affiché' : 'Loyer mensuel'}</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              keyboardType="number-pad"
              placeholder={transaction === 'achat' ? '285000' : '920'}
              placeholderTextColor="#9AA1AC"
            />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.label}>Surface (m²)</Text>
            <TextInput
              style={styles.input}
              value={surface}
              onChangeText={setSurface}
              keyboardType="number-pad"
              placeholder="62"
              placeholderTextColor="#9AA1AC"
            />
          </View>
        </View>

        <View>
          <Text style={styles.label}>Nombre de pièces</Text>
          <TextInput
            style={styles.input}
            value={rooms}
            onChangeText={setRooms}
            keyboardType="number-pad"
            placeholder="3"
            placeholderTextColor="#9AA1AC"
          />
        </View>

        <View>
          <Text style={styles.label}>Contact vendeur / agence (facultatif)</Text>
          <TextInput
            style={styles.input}
            value={contact}
            onChangeText={setContact}
            placeholder="Nom, téléphone ou agence"
            placeholderTextColor="#9AA1AC"
          />
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            {docCount} documents seront à demander automatiquement selon le type de bien et la transaction.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable onPress={handleSubmit} style={styles.submitButton}>
          <Text style={styles.submitLabel}>Créer la fiche et planifier la visite</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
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
  title: {fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.ink},
  form: {padding: spacing.xl, gap: spacing.lg + 2},
  row: {flexDirection: 'row', gap: spacing.md},
  label: {fontFamily: fonts.semibold, fontSize: 12, color: colors.inkMuted, marginBottom: 6},
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 9,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14.5,
    fontFamily: fonts.regular,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  infoBox: {
    flexDirection: 'row',
    padding: spacing.md + 2,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
  },
  infoText: {flex: 1, fontFamily: fonts.regular, fontSize: 12.5, color: colors.accentStrong, lineHeight: 18},
  footer: {padding: spacing.xl, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface},
  submitButton: {
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
  },
  submitLabel: {color: colors.white, fontFamily: fonts.semibold, fontSize: 14.5},
});
