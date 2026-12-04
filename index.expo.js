import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {registerRootComponent} from 'expo';
import {useFonts} from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {openDatabaseSync} from 'expo-sqlite';
import App from './App';
import {sqliteStorage} from './src/db';

const fonts = {
  'HankenGrotesk-Light': require('./assets/fonts/HankenGrotesk-Light.ttf'),
  'HankenGrotesk-Medium': require('./assets/fonts/HankenGrotesk-Medium.ttf'),
  'HankenGrotesk-Regular': require('./assets/fonts/HankenGrotesk-Regular.ttf'),
  'HankenGrotesk-SemiBold': require('./assets/fonts/HankenGrotesk-SemiBold.ttf'),
};

// The original bare entry still uses its original OP-SQLite dependency.
// Expo builds use the SDK's bundled SQLite runtime with the same schema.
let storage;
function getStorage() {
  if (!storage) {
    const db = openDatabaseSync('rasid.db');
    storage = sqliteStorage(
      {
        run: (sql, params) => { db.runSync(sql, params ?? []); },
        all: (sql, params) => db.getAllSync(sql, params ?? []),
      },
      AsyncStorage,
    );
  }
  return storage;
}

function ExpoApp() {
  const [loaded, error] = useFonts(fonts);
  if (!loaded && !error) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator accessibilityLabel="Loading application fonts" />
      </View>
    );
  }
  return <App storage={getStorage()} />;
}

const styles = StyleSheet.create({
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center'},
});

registerRootComponent(ExpoApp);
