import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {registerRootComponent} from 'expo';
import {openDatabaseSync} from 'expo-sqlite';

jest.mock('expo', () => ({registerRootComponent: jest.fn()}));
jest.mock('expo-font', () => ({useFonts: () => [true, null]}));
jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => {
    const {DatabaseSync} = process.getBuiltinModule('node:sqlite');
    const db = new DatabaseSync(':memory:');
    return {
      runSync: (sql, params) => db.prepare(sql).run(...params),
      getAllSync: (sql, params) => db.prepare(sql).all(...params),
    };
  }),
}));

require('../index.expo');

test('Expo registers and renders the original app with initialized SQLite', async () => {
  expect(registerRootComponent).toHaveBeenCalledTimes(1);
  const ExpoApp = registerRootComponent.mock.calls[0][0];
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(<ExpoApp />);
  });
  expect(openDatabaseSync).toHaveBeenCalledWith('rasid.db');
  expect(JSON.stringify(renderer.toJSON())).toContain('Omar Haddad');
  await act(async () => renderer.unmount());
});
