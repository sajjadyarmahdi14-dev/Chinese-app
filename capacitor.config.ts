import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hanzipath.app',
  appName: 'jellyling',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
