import React, { memo, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { CarnetImmoLogo } from '../../../components/ui/CarnetImmoLogo';
import { CreditsButton } from '../../../components/ui/CreditsButton';
import { fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface MainHeaderProps {
  /** Prénom affiché dans le message d'accueil */
  userName?: string;
  /** Titre principal de l'écran */
  title?: string;
  /** Solde de crédits IA disponibles */
  credits: number;
  /** Callback au clic sur le bouton crédits */
  onCreditsPress?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * En-tête de l'écran principal (MainV2.dc.html) :
 * barre marque + crédits IA, puis salutation + titre "Mes biens".
 */
export const MainHeader = memo<MainHeaderProps>(
  ({
    userName = 'Alexandre',
    title = 'Mes biens',
    credits,
    onCreditsPress,
    style,
    testID = 'main-header',
  }) => {
    const colors = useThemeColors();

    const greetingStyle = useMemo<TextStyle[]>(
      () => [styles.greeting, { color: colors.muted }],
      [colors.muted],
    );

    const screenTitleStyle = useMemo<TextStyle[]>(
      () => [styles.screenTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );

    return (
      <View testID={testID} style={[styles.container, style]}>
        <View style={styles.topRow}>
          <CarnetImmoLogo testID={`${testID}-logo`} />
          <CreditsButton
            testID={`${testID}-credits`}
            credits={credits}
            onPress={onCreditsPress}
          />
        </View>

        <View style={styles.titleBlock}>
          <Text testID={`${testID}-greeting`} style={greetingStyle}>
            Bonjour <Text style={styles.greetingName}>{userName}</Text>
          </Text>
          <Text testID={`${testID}-title`} style={screenTitleStyle}>
            {title}
          </Text>
        </View>
      </View>
    );
  },
);

MainHeader.displayName = 'MainHeader';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleBlock: {
    paddingTop: 12,
  },
  greeting: {
    fontFamily: fonts.body,
    fontSize: 16,
  },
  greetingName: {
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
  },
  screenTitle: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginTop: 2,
  },
});
