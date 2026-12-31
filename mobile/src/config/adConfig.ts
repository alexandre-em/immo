import { TestIds } from 'react-native-google-mobile-ads';

const IS_DEV = typeof __DEV__ !== 'undefined' && __DEV__;

/**
 * Identifiants Google AdMob centralisés.
 * En développement (__DEV__), utilise automatiquement les TestIds officiels Google AdMob.
 */
export const ADMOB_BANNER_UNIT_ID = IS_DEV
  ? TestIds.BANNER
  : 'ca-app-pub-9078161566965907/1830750394';
export const ADMOB_REWARDED_UNIT_ID = IS_DEV
  ? TestIds.REWARDED
  : 'ca-app-pub-9078161566965907/4447030240';
