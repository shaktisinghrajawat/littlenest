import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'LittleNest',
  webDir: 'www',
  bundledWebRuntime: false,
  ios: {
    scrollEnabled: true
  }
};

export default config;
