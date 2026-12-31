const React = require('react');
const { View } = require('react-native');

const BannerAd = props =>
  React.createElement(View, { testID: props.testID || 'admob-banner-ad' });

const createForAdRequest = () => ({
  addAdEventListener: () => () => {},
  load: () => {},
  show: () => Promise.resolve(),
});

module.exports = () => ({
  initialize: () => Promise.resolve([]),
});
module.exports.BannerAd = BannerAd;
module.exports.BannerAdSize = {
  ANCHORED_ADAPTIVE_BANNER: 'ANCHORED_ADAPTIVE_BANNER',
  BANNER: 'BANNER',
};
module.exports.RewardedAd = { createForAdRequest };
module.exports.RewardedAdEventType = {
  LOADED: 'loaded',
  EARNED_REWARD: 'earned_reward',
};
module.exports.AdEventType = {
  CLOSED: 'closed',
  ERROR: 'error',
};
module.exports.TestIds = {
  BANNER: 'ca-app-pub-3940256099942544/6300978111',
  REWARDED: 'ca-app-pub-3940256099942544/5224354917',
};
