import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDeviceId } from './deviceId';

describe('getDeviceId', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('creates and persists an id on first call', async () => {
    const id = await getDeviceId();

    expect(id).toMatch(/^device_/);
    expect(await AsyncStorage.getItem('appartment-looker-device-id')).toBe(
      id,
    );
  });

  it('returns the same id on subsequent calls', async () => {
    const first = await getDeviceId();
    const second = await getDeviceId();

    expect(second).toBe(first);
  });
});
