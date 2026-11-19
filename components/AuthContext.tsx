import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { SecureStorage, checkDeviceIntegrity } from "./SecureStorage";
import { authApi, ApiError, type User } from "./api";
import { Platform } from "react-native";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isBiometricEnabled: boolean;
  login: (email: string, password: string, useBiometric?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  enableBiometric: (enabled: boolean) => Promise<void>;
  checkSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [deviceSecure, setDeviceSecure] = useState(true);

  // Check device integrity on startup
  useEffect(() => {
    (async () => {
      const integrity = await checkDeviceIntegrity();
      setDeviceSecure(integrity.isSecure);
      if (!integrity.isSecure) {
        console.warn('[Security] Device integrity check failed:', integrity.warnings);
      }
    })();
  }, []);

  // Restore a persisted session on cold start with secure storage
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Check session expiration first
        const sessionExpired = await SecureStorage.isSessionExpired();
        if (sessionExpired) {
          await SecureStorage.clearAll();
          if (!cancelled) setIsLoading(false);
          return;
        }

        const stored = await SecureStorage.getAuthToken();
        if (!stored) return;

        const result = await authApi.me(stored);
        if (cancelled) return;
        setToken(stored);
        setUser(result?.user ?? null);
        
        // Check if biometric is enabled
        const biometricEnabled = await SecureStorage.isBiometricEnabled();
        setIsBiometricEnabled(biometricEnabled);
      } catch (error) {
        // Distinguish a server-reported invalid/expired token from a transient
        // network failure. Only the former clears the stored session.
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          await SecureStorage.clearAuthToken();
        } else {
          console.warn("[auth] Session restore failed (transient/none server-side), keeping token.", error);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async (jwt: string, profile: User) => {
    await SecureStorage.setAuthToken(jwt);
    await SecureStorage.setUserProfile(profile as Record<string, unknown>);
    setToken(jwt);
    setUser(profile);
  }, []);

  const login = useCallback(
    async (email: string, password: string, useBiometric = false) => {
      // Input validation
      if (!email.trim() || !password) {
        throw new Error("Email and password are required.");
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        throw new Error("Invalid email format.");
      }

      const result = await authApi.login(email.trim(), password);
      await persist(result.token, result.user);
      
      // Enable biometric if requested and available
      if (useBiometric) {
        await SecureStorage.setBiometricEnabled(true);
        setIsBiometricEnabled(true);
      }
    },
    [persist]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      // Input validation
      if (!name.trim()) {
        throw new Error("Name is required.");
      }
      if (!email.trim()) {
        throw new Error("Email is required.");
      }
      if (password.length < 12) {
        throw new Error("Password must be at least 12 characters.");
      }
      // Check password complexity
      const hasUpper = /[A-Z]/.test(password);
      const hasLower = /[a-z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecial = /[^A-Za-z0-9]/.test(password);
      
      if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
        throw new Error("Password must contain uppercase, lowercase, number, and special character.");
      }

      const result = await authApi.register(name.trim(), email.trim(), password);
      await persist(result.token, result.user);
    },
    [persist]
  );

  const logout = useCallback(async () => {
    await SecureStorage.clearAll();
    setToken(null);
    setUser(null);
    setIsBiometricEnabled(false);
  }, []);

  const enableBiometric = useCallback(async (enabled: boolean) => {
    await SecureStorage.setBiometricEnabled(enabled);
    setIsBiometricEnabled(enabled);
  }, []);

  const checkSession = useCallback(async () => {
    const expired = await SecureStorage.isSessionExpired();
    if (expired) {
      await logout();
      return false;
    }
    await SecureStorage.updateLastActivity();
    return true;
  }, [logout]);

  // Warn if device is not secure
  if (!deviceSecure && !isLoading) {
    console.warn('[Security] Running on potentially compromised device');
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isBiometricEnabled,
        login,
        register,
        logout,
        enableBiometric,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
