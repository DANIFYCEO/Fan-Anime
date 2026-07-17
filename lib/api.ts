import Constants from 'expo-constants';

// Dynamically resolve the dev machine's IP from the Expo bundler
// Falls back to the real LAN IP so it works on physical devices even without Expo CLI
const debuggerHost = Constants.expoConfig?.hostUri;
const localIp = debuggerHost?.split(':')[0] || '10.68.35.246';

export const BACKEND_URL = `http://${localIp}:3000`;
