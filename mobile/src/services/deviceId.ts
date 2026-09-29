import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';
import { generateId } from '../utils/id';

// Permanent identity for the backend's `x-user-id` header (see
// back/src/shared/http/user-id.decorator.ts). There is no login/signup flow
// by deliberate product choice, so this device-generated id IS the account
// — it has to survive an app uninstall/reinstall, not just a cold start.
//
// The two platforms need different storage:
// - iOS: the Keychain survives uninstall/reinstall by default (until the
//   user resets the device or explicitly clears it), no backup service
//   needed.
// - Android: Keychain-style storage here would be Keystore-backed, and
//   Keystore keys are hardware-bound — they never survive backup/restore,
//   so an encrypted value would come back permanently unreadable. Plain
//   AsyncStorage + Android's OS-level Auto Backup (enabled in
//   AndroidManifest.xml, see the xml/ backup rules next to it) is what
//   makes this durable on Android instead.
const STORAGE_KEY = 'appartment-looker-device-id';
const KEYCHAIN_SERVICE = 'com.appartmentlooker.deviceid';

let cached: string | undefined;

async function readPersisted(): Promise<string | undefined> {
  if (Platform.OS === 'ios') {
    const credentials = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    return credentials ? credentials.password : undefined;
  }

  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  return stored ?? undefined;
}

async function persist(id: string): Promise<void> {
  if (Platform.OS === 'ios') {
    await Keychain.setGenericPassword('device-id', id, {
      service: KEYCHAIN_SERVICE,
    });
    return;
  }

  await AsyncStorage.setItem(STORAGE_KEY, id);
}

export async function getDeviceId(): Promise<string> {
  if (cached) return cached;

  const stored = await readPersisted();
  if (stored) {
    cached = stored;
    return stored;
  }

  const created = generateId('device');
  await persist(created);
  cached = created;
  return created;
}
