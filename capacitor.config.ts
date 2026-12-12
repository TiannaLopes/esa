import type { CapacitorConfig } from '@capacitor/cli'

// Native wrapper for the App Store / Google Play. The web build in .output/public is bundled into the app,
// so it works offline and never loads remote code. See docs/APP_STORE.md.
const config: CapacitorConfig = {
  // TODO: change to a reverse-domain ID you own before the first upload (it can't be changed later).
  appId: 'com.tiannalopes.esacopilot',
  appName: 'ESA Copilot',
  webDir: '.output/public',
  ios: { contentInset: 'never' },
}

export default config
