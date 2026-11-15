module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['react-native-gesture-handler/jestSetup'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native[a-z-]*|@react-navigation|react-native-.*|@reduxjs/toolkit|react-redux|immer|redux|redux-thunk|reselect)/)',
  ],
};
