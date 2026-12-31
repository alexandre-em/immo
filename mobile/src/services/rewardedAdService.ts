import {
  AdEventType,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';

import { ADMOB_REWARDED_UNIT_ID } from '../config/adConfig';

export interface ShowRewardedAdResult {
  earned: boolean;
}

/**
 * Charge et affiche une publicité vidéo récompensée AdMob.
 */
export function showRewardedAd(): Promise<ShowRewardedAdResult> {
  return new Promise((resolve, reject) => {
    const rewarded = RewardedAd.createForAdRequest(ADMOB_REWARDED_UNIT_ID, {
      requestNonPersonalizedAdsOnly: true,
    });

    let earned = false;
    let settled = false;

    const cleanup = () => {
      unsubLoaded();
      unsubEarned();
      unsubClosed();
      unsubError();
    };

    const unsubLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        rewarded.show().catch(err => {
          if (!settled) {
            settled = true;
            cleanup();
            reject(err);
          }
        });
      },
    );

    const unsubEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        earned = true;
      },
    );

    const unsubClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve({ earned });
      }
    });

    const unsubError = rewarded.addAdEventListener(AdEventType.ERROR, err => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(
          err instanceof Error
            ? err
            : new Error('Impossible de charger la publicité'),
        );
      }
    });

    rewarded.load();
  });
}
