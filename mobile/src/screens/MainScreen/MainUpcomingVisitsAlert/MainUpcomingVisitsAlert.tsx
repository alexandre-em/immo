import React, { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Banner } from '../../../components/ui/Banner';

export interface MainUpcomingVisitsAlertProps {
  /** Nombre de visites planifiées à venir */
  count: number;
  /** Titre du prochain bien à visiter */
  nextPropertyTitle?: string | null;
  /** Date ISO du prochain rendez-vous */
  nextVisitAt?: string | null;
  /** Callback au clic sur "Voir le bien" */
  onPress?: () => void;
  /** Callback à la fermeture de la bannière */
  onDismiss?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

const formatVisitDate = (isoDate?: string | null): string | null => {
  if (!isoDate) {
    return null;
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
};

/**
 * Bannière d'alerte prochains rendez-vous de l'écran principal.
 */
export const MainUpcomingVisitsAlert = memo<MainUpcomingVisitsAlertProps>(
  ({
    count,
    nextPropertyTitle,
    nextVisitAt,
    onPress,
    onDismiss,
    style,
    testID = 'main-upcoming-visits-alert',
  }) => {
    if (count <= 0) {
      return null;
    }

    const title = count === 1 ? '1 visite à venir' : `${count} visites à venir`;
    const formattedDate = formatVisitDate(nextVisitAt);

    let body =
      count === 1
        ? '1 rendez-vous de visite planifié'
        : `${count} rendez-vous de visite planifiés`;
    if (nextPropertyTitle && formattedDate) {
      body = `Prochaine (${formattedDate}) : ${nextPropertyTitle}`;
    } else if (nextPropertyTitle) {
      body = `Prochaine : ${nextPropertyTitle}`;
    }

    return (
      <View testID={testID} style={[styles.container, style]}>
        <Banner
          variant="info"
          title={title}
          body={body}
          actionLabel={onPress ? 'Voir le bien' : undefined}
          onAction={onPress}
          onClose={onDismiss}
        />
      </View>
    );
  },
);

MainUpcomingVisitsAlert.displayName = 'MainUpcomingVisitsAlert';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 12,
    marginTop: 12,
  },
});
