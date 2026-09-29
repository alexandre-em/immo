import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from '../utils/id';

// Temporary auth stand-in, mirroring the backend's own `x-user-id` stopgap
// (see back/src/shared/http/user-id.decorator.ts). Once real Google/Apple
// Sign-In lands, this id is what existing local data needs to migrate away
// from — not a permanent identity.
const STORAGE_KEY = 'appartment-looker-device-id';

let cached: string | undefined;

export async function getDeviceId(): Promise<string> {
  if (cached) return cached;

  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (stored) {
    cached = stored;
    return stored;
  }

  const created = generateId('device');
  await AsyncStorage.setItem(STORAGE_KEY, created);
  cached = created;
  return created;
}
