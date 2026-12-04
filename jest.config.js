module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transform: {'^.+\\.ttf$': require.resolve('@react-native/jest-preset/jest/assetFileTransformer.js')},
  transformIgnorePatterns: ['node_modules/(?!((jest-)?react-native|@react-native(-community)?|react-redux|@reduxjs|immer|reselect|redux|redux-thunk)/)'],
};
