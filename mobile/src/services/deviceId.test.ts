const KEYCHAIN_SERVICE = 'com.appartmentlooker.deviceid';
const STORAGE_KEY = 'appartment-looker-device-id';

function setup(os: 'ios' | 'android') {
  jest.resetModules();
  jest.doMock('react-native/Libraries/Utilities/Platform', () => ({
    default: {
      OS: os,
      select: (obj: Record<string, unknown>) => obj[os],
    },
  }));

  const AsyncStorage = require('@react-native-async-storage/async-storage') as {
    getItem: (key: string) => Promise<string | null>;
    setItem: (key: string, value: string) => Promise<void>;
  };
  const Keychain = require('react-native-keychain') as unknown as {
    setGenericPassword: jest.Mock;
    getGenericPassword: jest.Mock;
  };
  const { getDeviceId } = require('./deviceId') as typeof import('./deviceId');

  return { getDeviceId, AsyncStorage, Keychain };
}

describe('getDeviceId', () => {
  describe('on Android', () => {
    it('creates and persists an id in AsyncStorage on first call', async () => {
      const { getDeviceId, AsyncStorage, Keychain } = setup('android');

      const id = await getDeviceId();

      expect(id).toMatch(/^device_/);
      expect(await AsyncStorage.getItem(STORAGE_KEY)).toBe(id);
      expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
    });

    it('returns the same id on subsequent calls without regenerating it', async () => {
      const { getDeviceId } = setup('android');

      const first = await getDeviceId();
      const second = await getDeviceId();

      expect(second).toBe(first);
    });

    it('reads a value already persisted in AsyncStorage instead of generating a new one', async () => {
      const { getDeviceId, AsyncStorage } = setup('android');
      await AsyncStorage.setItem(STORAGE_KEY, 'device_existing');

      const id = await getDeviceId();

      expect(id).toBe('device_existing');
    });
  });

  describe('on iOS', () => {
    it('creates and persists an id in the Keychain on first call', async () => {
      const { getDeviceId, AsyncStorage, Keychain } = setup('ios');

      const id = await getDeviceId();

      expect(id).toMatch(/^device_/);
      expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
        'device-id',
        id,
        { service: KEYCHAIN_SERVICE },
      );
      expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('returns the same id on subsequent calls without regenerating it', async () => {
      const { getDeviceId, Keychain } = setup('ios');

      const first = await getDeviceId();
      const second = await getDeviceId();

      expect(second).toBe(first);
      expect(Keychain.setGenericPassword).toHaveBeenCalledTimes(1);
    });

    it('reads a value already persisted in the Keychain instead of generating a new one', async () => {
      const { getDeviceId, Keychain } = setup('ios');
      await Keychain.getGenericPassword.mockResolvedValueOnce({
        username: 'device-id',
        password: 'device_existing',
        service: KEYCHAIN_SERVICE,
        storage: 'Keychain',
      });

      const id = await getDeviceId();

      expect(id).toBe('device_existing');
      expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
    });
  });
});
