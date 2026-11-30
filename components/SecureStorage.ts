/**
 * Secure Storage for Mobile App
 *
 * Uses Expo's hardware-backed SecureStore (Keychain / Android Keystore).
 * Passcodes are salted & SHA-256 hashed via expo-crypto before storage.
 * No custom XOR ciphers or hardcoded encryption keys.
 */
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

const STORAGE_KEYS = {
  AUTH_TOKEN: 'fbc_auth_token',
  REFRESH_TOKEN: 'fbc_refresh_token',
  USER_PROFILE: 'fbc_user_profile',
  CSRF_TOKEN: 'fbc_csrf_token',
  BIOMETRIC_ENABLED: 'fbc_biometric_enabled',
  PASSCODE_HASH: 'fbc_passcode_hash',
  PASSCODE_SALT: 'fbc_passcode_salt',
  LAST_ACTIVITY: 'fbc_last_activity',
  DEVICE_FINGERPRINT: 'fbc_device_fingerprint',
} as const;

const SESSION_TIMEOUT_MS = 8 * 60 * 60 * 1000;
const BIOMETRIC_PROMPT_MESSAGE = 'Authenticate to access FreightBrokerCMR';

function isNativeSecureStoreAvailable(): boolean {
  return Platform.OS !== 'web';
}

export async function checkDeviceIntegrity(): Promise<{
  isSecure: boolean;
  isEmulator: boolean;
  isRooted: boolean | null;
  warnings: string[];
}> {
  const warnings: string[] = [];
  let isRooted: boolean | null = null;
  const isEmulator = Platform.OS !== 'web' && !Device.isDevice;

  if (isEmulator) {
    warnings.push('Running on an emulator/simulator');
  }

  if (Platform.OS !== 'web' && typeof Device.isRootedExperimentalAsync === 'function') {
    try {
      isRooted = await Device.isRootedExperimentalAsync();
      if (isRooted) {
        warnings.push('Device appears rooted or jailbroken');
      }
    } catch {
      isRooted = null;
      warnings.push('Unable to determine device root status');
    }
  } else if (Platform.OS === 'web') {
    warnings.push('Hardware keystore and native root checks are unavailable on web');
  }

  return {
    isSecure: isRooted !== true,
    isEmulator,
    isRooted,
    warnings,
  };
}

export const SecureStorage = {
  async setAuthToken(token: string): Promise<void> {
    if (!isNativeSecureStoreAvailable()) {
      throw new Error('SecureStore is unavailable on this platform');
    }
    await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await this.updateLastActivity();
  },

  async getAuthToken(): Promise<string | null> {
    if (!isNativeSecureStoreAvailable()) return null;
    const biometric = await this.isBiometricEnabled();
    return SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN, {
      requireAuthentication: biometric,
      authenticationPrompt: BIOMETRIC_PROMPT_MESSAGE,
    });
  },

  async clearAuthToken(): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.USER_PROFILE);
  },

  async setRefreshToken(token: string): Promise<void> {
    if (!isNativeSecureStoreAvailable()) {
      throw new Error('SecureStore is unavailable on this platform');
    }
    await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async getRefreshToken(): Promise<string | null> {
    if (!isNativeSecureStoreAvailable()) return null;
    return SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
  },

  async setUserProfile(profile: Record<string, unknown>): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await SecureStore.setItemAsync(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile), {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async getUserProfile(): Promise<Record<string, unknown> | null> {
    if (!isNativeSecureStoreAvailable()) return null;
    const raw = await SecureStore.getItemAsync(STORAGE_KEYS.USER_PROFILE);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER_PROFILE);
      return null;
    }
  },

  async setCSRFToken(token: string): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await SecureStore.setItemAsync(STORAGE_KEYS.CSRF_TOKEN, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async getCSRFToken(): Promise<string | null> {
    if (!isNativeSecureStoreAvailable()) return null;
    return SecureStore.getItemAsync(STORAGE_KEYS.CSRF_TOKEN);
  },

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await SecureStore.setItemAsync(STORAGE_KEYS.BIOMETRIC_ENABLED, String(enabled));
  },

  async isBiometricEnabled(): Promise<boolean> {
    if (!isNativeSecureStoreAvailable()) return false;
    const value = await SecureStore.getItemAsync(STORAGE_KEYS.BIOMETRIC_ENABLED);
    return value === 'true';
  },

  async setAppPasscode(passcode: string): Promise<void> {
    if (!isNativeSecureStoreAvailable()) {
      throw new Error('SecureStore is unavailable on this platform');
    }
    if (!/^\d{4,8}$/.test(passcode)) {
      throw new Error('Passcode must be 4 to 8 digits');
    }
    const salt = Crypto.randomUUID();
    const digest = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${salt}:${passcode}`
    );
    await SecureStore.setItemAsync(STORAGE_KEYS.PASSCODE_SALT, salt, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await SecureStore.setItemAsync(STORAGE_KEYS.PASSCODE_HASH, digest, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async verifyAppPasscode(passcode: string): Promise<boolean> {
    if (!isNativeSecureStoreAvailable()) return false;
    const salt = await SecureStore.getItemAsync(STORAGE_KEYS.PASSCODE_SALT);
    const storedHash = await SecureStore.getItemAsync(STORAGE_KEYS.PASSCODE_HASH);
    if (!salt || !storedHash) return false;
    const digest = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${salt}:${passcode}`
    );
    return digest === storedHash;
  },

  async clearAppPasscode(): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await SecureStore.deleteItemAsync(STORAGE_KEYS.PASSCODE_SALT);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.PASSCODE_HASH);
  },

  async updateLastActivity(): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await SecureStore.setItemAsync(STORAGE_KEYS.LAST_ACTIVITY, String(Date.now()));
  },

  async isSessionExpired(): Promise<boolean> {
    if (!isNativeSecureStoreAvailable()) return false;
    const lastActivity = await SecureStore.getItemAsync(STORAGE_KEYS.LAST_ACTIVITY);
    if (!lastActivity) return true;
    const elapsed = Date.now() - parseInt(lastActivity, 10);
    return Number.isNaN(elapsed) || elapsed > SESSION_TIMEOUT_MS;
  },

  async clearAll(): Promise<void> {
    if (!isNativeSecureStoreAvailable()) return;
    await Promise.all(
      Object.values(STORAGE_KEYS).map((key) => SecureStore.deleteItemAsync(key))
    );
  },

  async getDeviceFingerprint(): Promise<string> {
    if (!isNativeSecureStoreAvailable()) {
      return `web-${Crypto.randomUUID()}`;
    }
    let fingerprint = await SecureStore.getItemAsync(STORAGE_KEYS.DEVICE_FINGERPRINT);
    if (!fingerprint) {
      fingerprint = Crypto.randomUUID();
      await SecureStore.setItemAsync(STORAGE_KEYS.DEVICE_FINGERPRINT, fingerprint, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    }
    return fingerprint;
  },
};

export default SecureStorage;
