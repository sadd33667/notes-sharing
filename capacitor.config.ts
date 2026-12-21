import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'NoteShare',
  webDir: 'www',
  server: {
    // The dev backend is plain http, so the app must run as http too (no mixed content).
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
