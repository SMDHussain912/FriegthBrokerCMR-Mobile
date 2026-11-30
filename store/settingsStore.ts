import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_STORAGE_KEY = 'freightbroker_preferences_v1';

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

export type NotificationChannelConfig = ChannelConfig & { soundName?: string };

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
  trustedDeviceCount: number;
  passkeyEnabled: boolean;
  backupCodeCount: number;
}

export interface NotificationsSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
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
    start: string;
    end: string;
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
  accentColor: string;
  defaultListView: 'cards' | 'compact';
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
  cellularDataLimit: number;
  clearCacheOnExit: boolean;
  cacheClearedAt?: number;
}

export interface PrivacySettings {
  analytics: 'full' | 'anonymous' | 'none';
  crashReporting: boolean;
  usageData: boolean;
  personalization: boolean;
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
    trustedDeviceCount: 0,
    passkeyEnabled: false,
    backupCodeCount: 0,
  },
  notifications: {
    pushEnabled: true,
    emailEnabled: true,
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
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '07:00',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    },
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
    accentColor: '#3B82F6',
    defaultListView: 'cards',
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
    personalization: true,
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

export interface SettingsState {
  settings: SettingsSchema;
  isLoading: boolean;
  error: string | null;

  loadSettings: () => Promise<void>;
  updateSettings: (partial: Partial<SettingsSchema>) => Promise<void>;
  resetSettings: () => Promise<void>;
  importSettings: (json: string) => Promise<void>;
  exportSettings: () => string;
  resetToDefaults: () => Promise<void>;

  setBiometricAuth: (enabled: boolean) => void;
  setTwoFactorAuth: (type: TwoFactorAuth) => void;
  enablePasscode: (enabled: boolean) => void;
  setSessionTimeout: (timeout: SessionTimeout) => void;
  setLoginAlerts: (enabled: boolean) => void;
  setPasskeyEnabled: (enabled: boolean) => void;
  setSecurityMetadata: (meta: { trustedDeviceCount?: number; backupCodeCount?: number }) => void;

  setPushEnabled: (enabled: boolean) => void;
  setEmailEnabled: (enabled: boolean) => void;
  setChannelEnabled: (channel: keyof NotificationsSettings['channels'], enabled: boolean) => void;
  updateChannel: (channel: keyof NotificationsSettings['channels'], config: Partial<ChannelConfig>) => void;
  setQuietHours: (config: NotificationsSettings['quietHours']) => void;
  setQuietHoursEnabled: (enabled: boolean) => void;
  setQuietHoursStart: (start: string) => void;
  setQuietHoursEnd: (end: string) => void;
  setVibration: (enabled: boolean) => void;
  setSound: (sound: NotificationsSettings['sound']) => void;
  setBadgeCount: (enabled: boolean) => void;
  setGrouping: (enabled: boolean) => void;
  setPreview: (preview: NotificationsSettings['preview']) => void;
  setCriticalAlerts: (enabled: boolean) => void;

  setTheme: (theme: ThemeMode) => void;
  setDensity: (density: Density) => void;
  setFontSize: (size: FontSizeOption) => void;
  setFontFamily: (family: FontFamilyOption) => void;
  toggleReducedMotion: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setColorBlindMode: (mode: ColorBlindMode) => void;
  setAccentColor: (color: string) => void;
  setDefaultListView: (view: AppearanceSettings['defaultListView']) => void;

  setAutoSync: (enabled: boolean) => void;
  setSyncInterval: (interval: SyncInterval) => void;
  setWifiOnly: (enabled: boolean) => void;
  setImageQuality: (quality: ImageQuality) => void;
  setCacheSize: (size: CacheSize) => void;
  setOfflineRetention: (days: OfflineRetention) => void;
  clearCache: () => void;
  exportData: () => Promise<void>;

  setAnalytics: (level: PrivacySettings['analytics']) => void;
  setCrashReporting: (enabled: boolean) => void;
  setPersonalization: (enabled: boolean) => void;
  setDataSharing: (enabled: boolean) => void;
  requestDataDeletion: () => Promise<void>;
  downloadData: () => Promise<void>;

  setDeveloperMode: (enabled: boolean) => void;
  toggleFeatureFlag: (flag: string) => void;
  setApiEndpoint: (endpoint: string) => void;
  setLogLevel: (level: AdvancedSettings['logLevel']) => void;
  runDiagnostics: () => Promise<{ ok: boolean; checkedAt: string }>;
}

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

async function persistSettings(next: SettingsSchema) {
  try {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.warn('[Settings] Failed to persist settings', err);
  }
}

function updateSettingsState(updater: (prev: SettingsSchema) => SettingsSchema) {
  const nextSettings = updater(storeState.settings);
  storeState = {
    ...storeState,
    settings: {
      ...nextSettings,
      lastUpdated: new Date().toISOString(),
    },
  };
  notifyListeners();
  void persistSettings(storeState.settings);
}

let storeState: SettingsState = {
  settings: DEFAULT_SETTINGS,
  isLoading: false,
  error: null,

  loadSettings: async () => {
    storeState = { ...storeState, isLoading: true, error: null };
    notifyListeners();
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SettingsSchema>;
        storeState = {
          ...storeState,
          settings: {
            ...DEFAULT_SETTINGS,
            ...parsed,
            account: { ...DEFAULT_SETTINGS.account, ...(parsed.account || {}) },
            notifications: {
              ...DEFAULT_SETTINGS.notifications,
              ...(parsed.notifications || {}),
              channels: {
                ...DEFAULT_SETTINGS.notifications.channels,
                ...(parsed.notifications?.channels || {}),
              },
              quietHours: {
                ...DEFAULT_SETTINGS.notifications.quietHours,
                ...(parsed.notifications?.quietHours || {}),
              },
            },
            appearance: { ...DEFAULT_SETTINGS.appearance, ...(parsed.appearance || {}) },
            data: { ...DEFAULT_SETTINGS.data, ...(parsed.data || {}) },
            privacy: { ...DEFAULT_SETTINGS.privacy, ...(parsed.privacy || {}) },
            advanced: { ...DEFAULT_SETTINGS.advanced, ...(parsed.advanced || {}) },
          },
          isLoading: false,
        };
      } else {
        storeState = { ...storeState, isLoading: false };
      }
    } catch {
      storeState = { ...storeState, error: 'Failed to load settings', isLoading: false };
    }
    notifyListeners();
  },

  updateSettings: async (partial) => {
    updateSettingsState((current) => ({
      ...current,
      ...partial,
      version: current.version + 1,
    }));
  },

  resetSettings: async () => {
    storeState = { ...storeState, settings: { ...DEFAULT_SETTINGS, lastUpdated: new Date().toISOString() } };
    notifyListeners();
    await persistSettings(storeState.settings);
  },

  resetToDefaults: async () => {
    await storeState.resetSettings();
  },

  importSettings: async (json: string) => {
    const imported = JSON.parse(json) as Partial<SettingsSchema>;
    if (!imported || typeof imported !== 'object') {
      throw new Error('Invalid settings payload');
    }
    updateSettingsState((current) => ({
      ...DEFAULT_SETTINGS,
      ...imported,
      version: (imported.version ?? current.version) + 1,
    }));
  },

  exportSettings: () => JSON.stringify(storeState.settings, null, 2),

  setBiometricAuth: (enabled) =>
    updateSettingsState((s) => ({ ...s, account: { ...s.account, biometricAuth: enabled } })),
  setTwoFactorAuth: (type) =>
    updateSettingsState((s) => ({ ...s, account: { ...s.account, twoFactorAuth: type } })),
  enablePasscode: (enabled) =>
    updateSettingsState((s) => ({ ...s, account: { ...s.account, passcodeEnabled: enabled } })),
  setSessionTimeout: (timeout) =>
    updateSettingsState((s) => ({ ...s, account: { ...s.account, sessionTimeout: timeout } })),
  setLoginAlerts: (enabled) =>
    updateSettingsState((s) => ({ ...s, account: { ...s.account, loginAlerts: enabled } })),
  setPasskeyEnabled: (enabled) =>
    updateSettingsState((s) => ({ ...s, account: { ...s.account, passkeyEnabled: enabled } })),
  setSecurityMetadata: (meta) =>
    updateSettingsState((s) => ({
      ...s,
      account: {
        ...s.account,
        ...(meta.trustedDeviceCount !== undefined ? { trustedDeviceCount: meta.trustedDeviceCount } : {}),
        ...(meta.backupCodeCount !== undefined ? { backupCodeCount: meta.backupCodeCount } : {}),
      },
    })),

  setPushEnabled: (enabled) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, pushEnabled: enabled } })),
  setEmailEnabled: (enabled) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, emailEnabled: enabled } })),
  setChannelEnabled: (channel, enabled) =>
    updateSettingsState((s) => ({
      ...s,
      notifications: {
        ...s.notifications,
        channels: {
          ...s.notifications.channels,
          [channel]: { ...s.notifications.channels[channel], enabled },
        },
      },
    })),
  updateChannel: (channel, config) =>
    updateSettingsState((s) => ({
      ...s,
      notifications: {
        ...s.notifications,
        channels: {
          ...s.notifications.channels,
          [channel]: { ...s.notifications.channels[channel], ...config },
        },
      },
    })),
  setQuietHours: (config) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, quietHours: config } })),
  setQuietHoursEnabled: (enabled) =>
    updateSettingsState((s) => ({
      ...s,
      notifications: { ...s.notifications, quietHours: { ...s.notifications.quietHours, enabled } },
    })),
  setQuietHoursStart: (start) =>
    updateSettingsState((s) => ({
      ...s,
      notifications: { ...s.notifications, quietHours: { ...s.notifications.quietHours, start } },
    })),
  setQuietHoursEnd: (end) =>
    updateSettingsState((s) => ({
      ...s,
      notifications: { ...s.notifications, quietHours: { ...s.notifications.quietHours, end } },
    })),
  setVibration: (enabled) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, vibration: enabled } })),
  setSound: (sound) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, sound } })),
  setBadgeCount: (enabled) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, badgeCount: enabled } })),
  setGrouping: (enabled) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, grouping: enabled } })),
  setPreview: (preview) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, preview } })),
  setCriticalAlerts: (enabled) =>
    updateSettingsState((s) => ({ ...s, notifications: { ...s.notifications, criticalAlerts: enabled } })),

  setTheme: (theme) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, theme } })),
  setDensity: (density) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, density } })),
  setFontSize: (fontSize) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, fontSize } })),
  setFontFamily: (fontFamily) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, fontFamily } })),
  toggleReducedMotion: (enabled) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, reducedMotion: enabled } })),
  setReducedMotion: (enabled) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, reducedMotion: enabled } })),
  setHighContrast: (enabled) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, highContrast: enabled } })),
  setColorBlindMode: (mode) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, colorBlindMode: mode } })),
  setAccentColor: (accentColor) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, accentColor } })),
  setDefaultListView: (defaultListView) =>
    updateSettingsState((s) => ({ ...s, appearance: { ...s.appearance, defaultListView } })),

  setAutoSync: (enabled) =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, autoSync: enabled } })),
  setSyncInterval: (syncInterval) =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, syncInterval } })),
  setWifiOnly: (wifiOnly) =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, wifiOnly } })),
  setImageQuality: (imageQuality) =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, imageQuality } })),
  setCacheSize: (cacheSize) =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, cacheSize } })),
  setOfflineRetention: (offlineRetention) =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, offlineRetention } })),
  clearCache: () =>
    updateSettingsState((s) => ({ ...s, data: { ...s.data, cacheClearedAt: Date.now() } })),
  exportData: async () => {
    await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  },

  setAnalytics: (analytics) =>
    updateSettingsState((s) => ({ ...s, privacy: { ...s.privacy, analytics } })),
  setCrashReporting: (crashReporting) =>
    updateSettingsState((s) => ({ ...s, privacy: { ...s.privacy, crashReporting } })),
  setPersonalization: (personalization) =>
    updateSettingsState((s) => ({ ...s, privacy: { ...s.privacy, personalization } })),
  setDataSharing: (dataSharing) =>
    updateSettingsState((s) => ({ ...s, privacy: { ...s.privacy, dataSharing } })),
  requestDataDeletion: async () => {
    updateSettingsState((s) => ({ ...s, privacy: { ...s.privacy, deleteAccount: true } }));
  },
  downloadData: async () => {
    await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
  },

  setDeveloperMode: (developerMode) =>
    updateSettingsState((s) => ({ ...s, advanced: { ...s.advanced, developerMode } })),
  toggleFeatureFlag: (flag) =>
    updateSettingsState((s) => ({
      ...s,
      advanced: {
        ...s.advanced,
        featureFlags: {
          ...s.advanced.featureFlags,
          [flag]: !s.advanced.featureFlags[flag],
        },
      },
    })),
  setApiEndpoint: (apiEndpoint) =>
    updateSettingsState((s) => ({ ...s, advanced: { ...s.advanced, apiEndpoint } })),
  setLogLevel: (logLevel) =>
    updateSettingsState((s) => ({ ...s, advanced: { ...s.advanced, logLevel } })),
  runDiagnostics: async () => ({
    ok: true,
    checkedAt: new Date().toISOString(),
  }),
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSettingsStore(): SettingsState;
export function useSettingsStore<T>(selector: (state: SettingsState) => T): T;
export function useSettingsStore<T>(selector?: (state: SettingsState) => T): SettingsState | T {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => storeState,
    () => storeState
  );
  return selector ? selector(snapshot) : snapshot;
}

export const selectAccountSettings = (state: SettingsState) => state.settings.account;
export const selectNotificationsSettings = (state: SettingsState) => state.settings.notifications;
export const selectAppearanceSettings = (state: SettingsState) => state.settings.appearance;
export const selectDataSettings = (state: SettingsState) => state.settings.data;
export const selectPrivacySettings = (state: SettingsState) => state.settings.privacy;
export const selectAdvancedSettings = (state: SettingsState) => state.settings.advanced;
export const selectIsLoading = (state: SettingsState) => state.isLoading;
export const selectError = (state: SettingsState) => state.error;

export const selectTheme = (state: SettingsState) => state.settings.appearance.theme;
export const selectBiometricAuth = (state: SettingsState) => state.settings.account.biometricAuth;
export const selectPushEnabled = (state: SettingsState) => state.settings.notifications.pushEnabled;
export const selectAutoSync = (state: SettingsState) => state.settings.data.autoSync;
