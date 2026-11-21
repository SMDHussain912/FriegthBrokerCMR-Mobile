import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import { Platform } from 'react-native';

// MMKV storage for fast, encrypted persistence
const storage = new MMKV({
  id: 'freightbroker-settings',
  encryptionKey: 'freightbroker-settings-key',
});

const mmkvStorage = {
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  getItem: (name: string) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  removeItem: (name: string) => {
    storage.delete(name);
  },
};

// ============================================
// SETTINGS SCHEMA TYPES
// ============================================

export type TwoFactorAuth = 'off' | 'totp' | 'sms';
export type SessionTimeout = 15 | 30 | 60 | 120 | 240;
export type PinLength = 4 | 6 | 8;
export type DeviceTrust = 'always' | 'new' | 'never';
export type ThemeMode = 'system' | 'dark' | 'light' | 'high-contrast';
export type Density = 'compact' | 'comfortable' | 'spacious';
export type FontSizeOption = 'small' | 'medium' | 'large' | 'xl';
export type FontFamilyOption = 'system' | 'inter' | 'roboto' | 'monospace';
export type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
export type StatusBadgeStyle = 'pill' | 'dot' | 'text';
export type SyncInterval = 'realtime' | 5 | 15 | 30 | 60;
export type CacheSize = 'small' | 'medium' | 'large' | 'unlimited';
export type OfflineRetention = 7 | 30 | 90 | 365;
export type ImageQuality = 'low' | 'medium' | 'high';

export interface ChannelConfig {
  enabled: boolean;
  sound: boolean;
  vibration: boolean;
  badge: boolean;
  priority: 'high' | 'normal' | 'low';
}

// ============================================
// SETTINGS SCHEMA
// ============================================

export interface AccountSettings {
  biometricAuth: boolean;
  twoFactorAuth: TwoFactorAuth;
  sessionTimeout: SessionTimeout;
  autoLock: boolean;
  pinLength: PinLength;
  deviceTrust: DeviceTrust;
  loginAlerts: boolean;
  apiKeyManagement: boolean;
  sessionHistory: boolean;
  passcodeEnabled: boolean;
  passcode: string; // encrypted
  trustedDevices: string[];
  passkeyEnabled: boolean;
  recoveryCodes: string[];
  securityQuestions: Record<string, string>;
}

export interface NotificationChannelConfig {
  enabled: boolean;
  sound: boolean;
  vibration: boolean;
  badge: boolean;
  priority: 'high' | 'normal' | 'low';
  soundName?: string;
}

export interface NotificationsSettings {
  pushEnabled: boolean;
  channels: {
    loadAssigned: ChannelConfig;
    loadUpdated: ChannelConfig;
    loadDelivered: ChannelConfig;
    carrierVetting: ChannelConfig;
    paymentReceived: ChannelConfig;
    paymentFailed: ChannelConfig;
    documentExpiring: ChannelConfig;
    systemAlerts: ChannelConfig;
    teamMentions: ChannelConfig;
    marketing: ChannelConfig;
  };
  quietHours: {
    enabled: boolean;
    start: string; // HH:mm
    end: string; // HH:mm
    timezone: string;
  };
  vibration: boolean;
  sound: 'default' | 'custom' | 'none';
  soundName: string;
  badgeCount: boolean;
  grouping: boolean;
  preview: 'always' | 'when-unlocked' | 'never';
  criticalAlerts: boolean;
}

export interface AppearanceSettings {
  theme: ThemeMode;
  density: Density;
  fontSize: FontSizeOption;
  fontFamily: FontFamilyOption;
  reducedMotion: boolean;
  colorBlindMode: ColorBlindMode;
  statusBadgeStyle: StatusBadgeStyle;
  animationsEnabled: boolean;
  hapticFeedback: boolean;
  highContrast: boolean;
  largeText: boolean;
  boldText: boolean;
  buttonShapes: boolean;
  onOffLabels: boolean;
}

export interface DataSettings {
  autoSync: boolean;
  syncInterval: SyncInterval;
  wifiOnly: boolean;
  backgroundSync: boolean;
  cacheSize: CacheSize;
  offlineRetention: OfflineRetention;
  imageQuality: ImageQuality;
  autoDownloadImages: boolean;
  autoDownloadDocuments: boolean;
  cellularDataLimit: number; // MB
  clearCacheOnExit: boolean;
}

export interface PrivacySettings {
  analytics: 'full' | 'anonymous' | 'none';
  crashReporting: boolean;
  usageData: boolean;
  locationTracking: 'never' | 'while-using' | 'always';
  dataRetention: 30 | 90 | 365 | 2555;
  exportFormat: 'json' | 'csv' | 'pdf';
  deleteAccount: boolean;
  shareUsage: boolean;
  personalizedAds: boolean;
  crossAppTracking: boolean;
  dataSharing: boolean;
  crashLogs: boolean;
  performanceMetrics: boolean;
  featureUsage: boolean;
  errorReporting: boolean;
  networkInspection: boolean;
}

export interface AdvancedSettings {
  developerMode: boolean;
  debugLogs: boolean;
  networkInspection: boolean;
  mockData: boolean;
  featureFlags: Record<string, boolean>;
  apiEndpoint: string;
  customHeaders: Record<string, string>;
  customUserAgent: string;
  requestTimeout: number;
  retryAttempts: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  showPerformanceOverlay: boolean;
  enableExperimentalFeatures: boolean;
  forceDarkMode: boolean;
  disableAnimations: boolean;
  showLayoutBounds: boolean;
  showTouchIndicators: boolean;
}

export interface SettingsSchema {
  account: AccountSettings;
  notifications: NotificationsSettings;
  appearance: AppearanceSettings;
  data: DataSettings;
  privacy: PrivacySettings;
  advanced: AdvancedSettings;
  version: number;
  lastUpdated: string;
}

// ============================================
// DEFAULT SETTINGS
// ============================================

export const DEFAULT_SETTINGS: SettingsSchema = {
  version: 1,
  lastUpdated: new Date().toISOString(),
  account: {
    biometricAuth: false,
    twoFactorAuth: 'off',
    sessionTimeout: 60,
    autoLock: true,
    pinLength: 6,
    deviceTrust: 'new',
    loginAlerts: true,
    apiKeyManagement: false,
    sessionHistory: true,
    passcodeEnabled: false,
    passcode: '',
    trustedDevices: [],
    passkeyEnabled: false,
    recoveryCodes: [],
    securityQuestions: {},
  },
  notifications: {
    pushEnabled: true,
    channels: {
      loadAssigned: { enabled: true, sound: true, vibration: true, badge: true, priority: 'high' },
      loadUpdated: { enabled: true, sound: false, vibration: true, badge: true, priority: 'normal' },
      loadDelivered: { enabled: true, sound: true, vibration: false, badge: true, priority: 'normal' },
      carrierVetting: { enabled: true, sound: true, vibration: true, badge: true, priority: 'high' },
      paymentReceived: { enabled: true, sound: true, vibration: true, badge: true, priority: 'high' },
      paymentFailed: { enabled: true, sound: true, vibration: true, badge: true, priority: 'high' },
      documentExpiring: { enabled: true, sound: false, vibration: true, badge: true, priority: 'normal' },
      systemAlerts: { enabled: true, sound: true, vibration: true, badge: true, priority: 'high' },
      teamMentions: { enabled: true, sound: true, vibration: false, badge: true, priority: 'normal' },
      marketing: { enabled: false, sound: false, vibration: false, badge: false, priority: 'low' },
    },
    quietHours: { enabled: false, start: '22:00', end: '07:00', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    vibration: true,
    sound: 'default',
    soundName: 'default',
    badgeCount: true,
    grouping: true,
    preview: 'when-unlocked',
    criticalAlerts: true,
  },
  appearance: {
    theme: 'system',
    density: 'comfortable',
    fontSize: 'medium',
    fontFamily: 'system',
    reducedMotion: false,
    colorBlindMode: 'none',
    statusBadgeStyle: 'pill',
    animationsEnabled: true,
    hapticFeedback: true,
    highContrast: false,
    largeText: false,
    boldText: false,
    buttonShapes: false,
    onOffLabels: false,
  },
  data: {
    autoSync: true,
    syncInterval: 'realtime',
    wifiOnly: false,
    backgroundSync: true,
    cacheSize: 'medium',
    offlineRetention: 30,
    imageQuality: 'medium',
    autoDownloadImages: true,
    autoDownloadDocuments: false,
    cellularDataLimit: 100,
    clearCacheOnExit: false,
  },
  privacy: {
    analytics: 'anonymous',
    crashReporting: true,
    usageData: true,
    locationTracking: 'while-using',
    dataRetention: 365,
    exportFormat: 'json',
    deleteAccount: false,
    shareUsage: false,
    personalizedAds: false,
    crossAppTracking: false,
    dataSharing: false,
    crashLogs: true,
    performanceMetrics: true,
    featureUsage: true,
    errorReporting: true,
    networkInspection: false,
  },
  advanced: {
    developerMode: false,
    debugLogs: false,
    networkInspection: false,
    mockData: false,
    featureFlags: {},
    apiEndpoint: '',
    customHeaders: {},
    customUserAgent: '',
    requestTimeout: 30000,
    retryAttempts: 3,
    logLevel: 'info',
    showPerformanceOverlay: false,
    enableExperimentalFeatures: false,
    forceDarkMode: false,
    disableAnimations: false,
    showLayoutBounds: false,
    showTouchIndicators: false,
  },
};

// ============================================
// SETTINGS STORE (ZUSTAND + MMKV)
// ============================================

interface SettingsState {
  settings: SettingsSchema;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<SettingsSchema>) => Promise<void>;
  resetSettings: () => Promise<void>;
  importSettings: (json: string) => Promise<void>;
  exportSettings: () => string;
  resetToDefaults: () => Promise<void>;
  
  // Account actions
  setBiometricAuth: (enabled: boolean) => void;
  setTwoFactorAuth: (type: TwoFactorAuth) => void;
  setPasscode: (passcode: string) => void;
  enablePasscode: (enabled: boolean) => void;
  addTrustedDevice: (deviceId: string) => void;
  removeTrustedDevice: (deviceId: string) => void;
  
  // Notification actions
  setPushEnabled: (enabled: boolean) => void;
  updateChannel: (channel: keyof NotificationsSettings['channels'], config: Partial<ChannelConfig>) => void;
  setQuietHours: (config: NotificationsSettings['quietHours']) => void;
  
  // Appearance actions
  setTheme: (theme: ThemeMode) => void;
  setDensity: (density: Density) => void;
  setFontSize: (size: FontSizeOption) => void;
  setFontFamily: (family: FontFamilyOption) => void;
  toggleReducedMotion: (enabled: boolean) => void;
  setColorBlindMode: (mode: ColorBlindMode) => void;
  
  // Data actions
  setAutoSync: (enabled: boolean) => void;
  setSyncInterval: (interval: SyncInterval) => void;
  setWifiOnly: (enabled: boolean) => void;
  
  // Privacy actions
  setAnalytics: (level: PrivacySettings['analytics']) => void;
  setCrashReporting: (enabled: boolean) => void;
  
  // Advanced actions
  setDeveloperMode: (enabled: boolean) => void;
  toggleFeatureFlag: (flag: string) => void;
  setApiEndpoint: (endpoint: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      isLoading: true,
      error: null,

      loadSettings: async () => {
        try {
          set({ isLoading: true, error: null });
          // Settings are loaded via persist middleware
          set({ isLoading: false });
        } catch (error) {
          set({ error: 'Failed to load settings', isLoading: false });
        }
      },

      updateSettings: async (partial) => {
        const current = get().settings;
        const updated = {
          ...current,
          ...partial,
          version: current.version + 1,
          lastUpdated: new Date().toISOString(),
        };
        set({ settings: updated });
      },

      resetSettings: async () => {
        set({ settings: DEFAULT_SETTINGS });
      },

      importSettings: async (json: string) => {
        try {
          const imported = JSON.parse(json);
          if (imported.version && imported.version > 0) {
            set({ settings: { ...DEFAULT_SETTINGS, ...imported } });
          }
        } catch (error) {
          throw new Error('Invalid settings file');
        }
      },

      exportSettings: () => {
        return JSON.stringify(get().settings, null, 2);
      },

      resetToDefaults: async () => {
        set({ settings: DEFAULT_SETTINGS });
      },

      // Account actions
      setBiometricAuth: (enabled) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, biometricAuth: enabled } }
      })),

      setTwoFactorAuth: (type) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, twoFactorAuth: type } }
      })),

      setPasscode: (passcode) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, passcode, passcodeEnabled: true } }
      })),

      enablePasscode: (enabled) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, passcodeEnabled: enabled } }
      })),

      addTrustedDevice: (deviceId) => set((state) => ({
        settings: {
          ...state.settings,
          account: {
            ...state.settings.account,
            trustedDevices: [...new Set([...state.settings.account.trustedDevices, deviceId])],
          },
        },
      })),

      removeTrustedDevice: (deviceId) => set((state) => ({
        settings: {
          ...state.settings,
          account: {
            ...state.settings.account,
            trustedDevices: state.settings.account.trustedDevices.filter((d) => d !== deviceId),
          },
        },
      })),

      setSessionTimeout: (timeout) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, sessionTimeout: timeout } },
      })),

      setLoginAlerts: (enabled) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, loginAlerts: enabled } },
      })),

      setPasskeyEnabled: (enabled) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, passkeyEnabled: enabled } },
      })),

      addRecoveryCode: (code) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, recoveryCodes: [...state.settings.account.recoveryCodes, code] } },
      })),

      removeRecoveryCode: (code) => set((state) => ({
        settings: { ...state.settings, account: { ...state.settings.account, recoveryCodes: state.settings.account.recoveryCodes.filter(c => c !== code) } },
      })),

      // Notification actions
      setPushEnabled: (enabled) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, pushEnabled: enabled } },
      })),

      setChannelEnabled: (channel, enabled) => set((state) => ({
        settings: {
          ...state.settings,
          notifications: {
            ...state.settings.notifications,
            channels: {
              ...state.settings.notifications.channels,
              [channel]: { ...state.settings.notifications.channels[channel], enabled },
            },
          },
        },
      })),

      setQuietHoursEnabled: (enabled) => set((state) => ({
        settings: {
          ...state.settings,
          notifications: {
            ...state.settings.notifications,
            quietHours: { ...state.settings.notifications.quietHours, enabled },
          },
        },
      })),

      setQuietHoursStart: (start) => set((state) => ({
        settings: {
          ...state.settings,
          notifications: {
            ...state.settings.notifications,
            quietHours: { ...state.settings.notifications.quietHours, start },
          },
        },
      })),

      setQuietHoursEnd: (end) => set((state) => ({
        settings: {
          ...state.settings,
          notifications: {
            ...state.settings.notifications,
            quietHours: { ...state.settings.notifications.quietHours, end },
          },
        },
      })),

      setVibration: (enabled) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, vibration: enabled } },
      })),

      setSound: (sound) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, sound } },
      })),

      setBadgeCount: (enabled) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, badgeCount: enabled } },
      })),

      setGrouping: (enabled) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, grouping: enabled } },
      })),

      setPreview: (preview) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, preview } },
      })),

      setCriticalAlerts: (enabled) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, criticalAlerts: enabled } },
      })),

      setEmailEnabled: (enabled) => set((state) => ({
        settings: { ...state.settings, notifications: { ...state.settings.notifications, emailEnabled: enabled } },
      })),

      // Appearance actions
      setTheme: (theme) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, theme } },
      })),

      setDensity: (density) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, density } },
      })),

      setFontSize: (fontSize) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, fontSize } },
      })),

      setFontFamily: (fontFamily) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, fontFamily } },
      })),

      toggleReducedMotion: (enabled) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, reducedMotion: enabled } },
      })),

      setColorBlindMode: (mode) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, colorBlindMode: mode } },
      })),

      setReducedMotion: (enabled) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, reducedMotion: enabled } },
      })),

      setHighContrast: (enabled) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, highContrast: enabled } },
      })),

      setAccentColor: (color) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, accentColor: color } },
      })),

      setDefaultListView: (view) => set((state) => ({
        settings: { ...state.settings, appearance: { ...state.settings.appearance, defaultListView: view } },
      })),

      // Data actions
      setAutoSync: (enabled) => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, autoSync: enabled } },
      })),

      setSyncInterval: (interval) => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, syncInterval: interval } },
      })),

      setWifiOnly: (enabled) => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, wifiOnly: enabled } },
      })),

      setImageQuality: (quality) => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, imageQuality: quality } },
      })),

      setCacheSize: (size) => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, cacheSize: size } },
      })),

      setOfflineRetention: (days) => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, offlineRetention: days } },
      })),

      clearCache: () => set((state) => ({
        settings: { ...state.settings, data: { ...state.settings.data, cacheClearedAt: Date.now() } },
      })),

      exportData: () => {
        // This would trigger a data export in a real app
        console.log('Exporting data...');
      },

      // Privacy actions
      setAnalytics: (level) => set((state) => ({
        settings: { ...state.settings, privacy: { ...state.settings.privacy, analytics: level } },
      })),

      setCrashReporting: (enabled) => set((state) => ({
        settings: { ...state.settings, privacy: { ...state.settings.privacy, crashReporting: enabled } },
      })),

      setPersonalization: (enabled) => set((state) => ({
        settings: { ...state.settings, privacy: { ...state.settings.privacy, personalization: enabled } },
      })),

      setDataSharing: (enabled) => set((state) => ({
        settings: { ...state.settings, privacy: { ...state.settings.privacy, dataSharing: enabled } },
      })),

      requestDataDeletion: () => {
        // This would trigger account deletion in a real app
        console.log('Requesting data deletion...');
      },

      downloadData: () => {
        // This would trigger data download in a real app
        console.log('Downloading data...');
      },

      // Advanced actions
      setDeveloperMode: (enabled) => set((state) => ({
        settings: { ...state.settings, advanced: { ...state.settings.advanced, developerMode: enabled } },
      })),

      toggleFeatureFlag: (flag) => set((state) => ({
        settings: {
          ...state.settings,
          advanced: {
            ...state.settings.advanced,
            featureFlags: { ...state.settings.advanced.featureFlags, [flag]: !state.settings.advanced.featureFlags[flag] },
          },
        },
      })),

      setApiEndpoint: (endpoint) => set((state) => ({
        settings: { ...state.settings, advanced: { ...state.settings.advanced, apiEndpoint: endpoint } },
      })),

      setLogLevel: (level) => set((state) => ({
        settings: { ...state.settings, advanced: { ...state.settings.advanced, logLevel: level } },
      })),

      resetSettings: () => set((state) => ({
        settings: { ...DEFAULT_SETTINGS },
      })),

      runDiagnostics: () => {
        // This would run system diagnostics in a real app
        console.log('Running diagnostics...');
      },
    }),
    {
      name: 'freightbroker-settings',
      storage: createJSONStorage(() => mmkvStorage),
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          return { ...DEFAULT_SETTINGS, ...persistedState };
        }
        return persistedState;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
        }
      },
    })
);

// ============================================
// SELECTORS FOR PERFORMANCE
// ============================================

export const selectAccountSettings = (state: SettingsState) => state.settings.account;
export const selectNotificationsSettings = (state: SettingsState) => state.settings.notifications;
export const selectAppearanceSettings = (state: SettingsState) => state.settings.appearance;
export const selectDataSettings = (state: SettingsState) => state.settings.data;
export const selectPrivacySettings = (state: SettingsState) => state.settings.privacy;
export const selectAdvancedSettings = (state: SettingsState) => state.settings.advanced;
export const selectIsLoading = (state: SettingsState) => state.isLoading;
export const selectError = (state: SettingsState) => state.error;

// Individual setting selectors for fine-grained reactivity
export const selectTheme = (state: SettingsState) => state.settings.appearance.theme;
export const selectBiometricAuth = (state: SettingsState) => state.settings.account.biometricAuth;
export const selectPushEnabled = (state: SettingsState) => state.settings.notifications.pushEnabled;
export const selectAutoSync = (state: SettingsState) => state.settings.data.autoSync;
