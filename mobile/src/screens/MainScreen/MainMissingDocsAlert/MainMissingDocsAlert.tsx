import React, { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Banner } from '../../../components/ui/Banner';

export interface MainMissingDocsAlertProps {
  /** Nombre de biens suivis ayant au moins un document manquant */
  propertiesCount: number;
  /** Nombre total de documents manquants */
  missingDocumentsCount: number;
  /** Callback au clic sur "Compléter" */
  onPress?: () => void;
  /** Callback à la fermeture de la bannière */
  onDismiss?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

/**
 * Bannière d'alerte documents manquants de l'écran principal.
 */
export const MainMissingDocsAlert = memo<MainMissingDocsAlertProps>(
  ({
    propertiesCount,
    missingDocumentsCount,
    onPress,
    onDismiss,
    style,
    testID = 'main-missing-docs-alert',
  }) => {
    if (propertiesCount <= 0 || missingDocumentsCount <= 0) {
      return null;
    }

    const title =
      missingDocumentsCount === 1
        ? '1 document manquant'
        : `${missingDocumentsCount} documents manquants`;

    const body =
      propertiesCount === 1
        ? '1 bien suivi à compléter avant offre'
        : `${propertiesCount} biens suivis à compléter avant offre`;

    return (
      <View testID={testID} style={[styles.container, style]}>
        <Banner
          variant="warn"
          title={title}
          body={body}
          actionLabel={onPress ? 'Compléter' : undefined}
          onAction={onPress}
          onClose={onDismiss}
        />
      </View>
    );
  },
);

MainMissingDocsAlert.displayName = 'MainMissingDocsAlert';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 12,
    marginTop: 14,
  },
});
