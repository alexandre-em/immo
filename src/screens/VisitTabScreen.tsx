import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { colors, fonts, radius, spacing } from '../theme/tokens';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../navigation/types';

/**
 * Entry point for the "Visite" tab: pick which property to open in visit
 * mode. Visit mode itself lives on the root stack (Visite screen) since it
 * needs to be reachable both from here and from "Ajouter un bien".
 */
export function VisitTabScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const properties = useAppStore(s => s.properties);

  const toVisit = properties.filter(p => p.status === 'to_visit');

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Visite</Text>
        <Text style={styles.subtitle}>Choisissez un bien à visiter</Text>
      </View>

      <FlatList
        data={toVisit}
        keyExtractor={p => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate('Visit', { propertyId: item.id })
            }
            style={styles.row}
          >
            <Text style={styles.address} numberOfLines={1}>
              {item.address}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Aucun bien en attente de visite pour le moment.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { padding: spacing.xl, paddingBottom: spacing.sm },
  title: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 24,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.inkMuted,
    marginTop: 2,
  },
  list: { padding: spacing.xl, paddingTop: spacing.sm, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  address: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13.5,
    color: colors.ink,
  },
  chevron: { fontSize: 18, color: colors.inkMuted },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: spacing.xxl,
  },
});
