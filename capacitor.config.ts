import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.karuhundeveloper.soundqr',
  appName: 'SoundQR',
  webDir: '.output/public',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    captureInput: false,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    // The app always opens its database with the 'no-encryption' mode. Leaving
    // the plugin default (true) makes it build an AndroidKeyStore master key and
    // an EncryptedSharedPreferences file at load time; when that file is restored
    // from a backup without its keystore key, every SQLite call rejects with the
    // unhelpful "CapacitorSQLitePlugin: null".
    CapacitorSQLite: {
      androidIsEncryption: false,
    },
  },
}

export default config
