import React, { memo, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

import { ADMOB_BANNER_UNIT_ID } from '../../../config/adConfig';
import { useAppSelector } from '../../../store/hooks';
import { selectIsAdFree } from '../../../store/slices/creditsSlice';

export interface AdBannerSlotProps {
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Emplacement de bannière publicitaire AdMob, masqué automatiquement si l'option "Sans pub" est active.
 */
export const AdBannerSlot = memo<AdBannerSlotProps>(
  ({ style, testID = 'ad-banner-slot' }) => {
    const isAdFree = useAppSelector(selectIsAdFree);
    const [hasFailed, setHasFailed] = useState(false);

    if (isAdFree || hasFailed) {
      return null;
    }

    return (
      <View testID={testID} style={[styles.container, style]}>
        <BannerAd
          unitId={ADMOB_BANNER_UNIT_ID}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdFailedToLoad={() => setHasFailed(true)}
        />
      </View>
    );
  },
);

AdBannerSlot.displayName = 'AdBannerSlot';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 50,
  },
});
