import { Platform } from 'react-native';

// Dev defaults only — the backend has no deployment target yet (see
// back/README.md). Android emulator can't reach the host machine's
// `localhost`, it needs the special `10.0.2.2` alias; iOS simulator can use
// `localhost` directly. A physical device needs your machine's LAN IP
// instead of either — edit this constant for that case.
const DEV_PORT = 3000;

export const API_BASE_URL =
  Platform.OS === 'android'
    ? `http://10.0.2.2:${DEV_PORT}`
    : `http://localhost:${DEV_PORT}`;
