import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { SecureStorage, checkDeviceIntegrity } from "./SecureStorage";
import { authApi, companiesApi, setApiCompanyId, ApiError, type User } from "./api";

export interface MfaChallenge {
  mfaToken: string;
  email: string;
}

export interface CompanyMembershipItem {
  id: string;
  name: string;
  type: string;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  companyId: string | null;
  companies: CompanyMembershipItem[];
  mfaChallenge: MfaChallenge | null;
  isLoading: boolean;
  isBiometricEnabled: boolean;
  login: (email: string, password: string, useBiometric?: boolean) => Promise<{ requiresMfa?: boolean }>;
  verifyMfaLogin: (code: string, useBiometric?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  switchCompany: (companyId: string) => void;
  refreshSession: () => Promise<string | null>;
  enableBiometric: (enabled: boolean) => Promise<void>;
  checkSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [companies, setCompanies] = useState<CompanyMembershipItem[]>([]);
  const [mfaChallenge, setMfaChallenge] = useState<MfaChallenge | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [deviceSecure, setDeviceSecure] = useState(true);

  const loadCompanies = useCallback(async (jwt: string) => {
    try {
      const res = await companiesApi.list(jwt);
      const list = (res?.companies || []).map((c) => ({
        id: String(c.id || c._id || ""),
        name: c.name,
        type: c.type,
        role: c.role,
      }));
      setCompanies(list);
      if (list.length > 0) {
        setCompanyId((prev) => {
          const chosen = prev && list.some((c) => c.id === prev) ? prev : list[0].id;
          setApiCompanyId(chosen);
          return chosen;
        });
      }
    } catch {
      // Non-fatal during onboarding before company creation
    }
  }, []);

  useEffect(() => {
    (async () => {
      const integrity = await checkDeviceIntegrity();
      setDeviceSecure(integrity.isSecure);
    })();
  }, []);

  const persist = useCallback(async (jwt: string, profile: User, refresh?: string) => {
    await SecureStorage.setAuthToken(jwt).catch(() => {});
    if (refresh) {
      await SecureStorage.setRefreshToken(refresh).catch(() => {});
    }
    await SecureStorage.setUserProfile(profile as unknown as Record<string, unknown>);
    setToken(jwt);
    setUser(profile);
    await loadCompanies(jwt);
  }, [loadCompanies]);

  const refreshSession = useCallback(async (): Promise<string | null> => {
    const storedRefresh = await SecureStorage.getRefreshToken().catch(() => null);
    if (!storedRefresh) return null;
    try {
      const res = await authApi.refresh(storedRefresh);
      const nextToken = res.token || res.accessToken;
      if (!nextToken) return null;
      await SecureStorage.setAuthToken(nextToken).catch(() => {});
      if (res.refreshToken) {
        await SecureStorage.setRefreshToken(res.refreshToken).catch(() => {});
      }
      setToken(nextToken);
      return nextToken;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const sessionExpired = await SecureStorage.isSessionExpired();
        if (sessionExpired) {
          const renewed = await refreshSession();
          if (!renewed) {
            await SecureStorage.clearAll();
            if (!cancelled) setIsLoading(false);
            return;
          }
        }

        const stored = await SecureStorage.getAuthToken();
        if (!stored) return;

        try {
          const result = await authApi.me(stored);
          if (cancelled) return;
          setToken(stored);
          setUser(result?.user ?? null);
          await loadCompanies(stored);
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) {
            const renewed = await refreshSession();
            if (renewed && !cancelled) {
              const result = await authApi.me(renewed);
              setToken(renewed);
              setUser(result?.user ?? null);
              await loadCompanies(renewed);
            } else {
              await SecureStorage.clearAuthToken();
            }
          } else {
            throw err;
          }
        }

        const biometricEnabled = await SecureStorage.isBiometricEnabled();
        if (!cancelled) setIsBiometricEnabled(biometricEnabled);
      } catch (error) {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          await SecureStorage.clearAuthToken();
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadCompanies, refreshSession]);

  const login = useCallback(
    async (email: string, password: string, useBiometric = false): Promise<{ requiresMfa?: boolean }> => {
      if (!email.trim() || !password) {
        throw new Error("Email and password are required.");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        throw new Error("Invalid email format.");
      }

      const result = await authApi.login(email.trim(), password);
      if (result.requiresMfa && result.mfaToken) {
        setMfaChallenge({ mfaToken: result.mfaToken, email: email.trim() });
        return { requiresMfa: true };
      }

      const tokenValue = result.token || result.accessToken;
      if (!tokenValue) {
        throw new Error("Authentication response missing access token.");
      }
      setMfaChallenge(null);
      await persist(tokenValue, result.user, result.refreshToken);

      if (useBiometric) {
        await SecureStorage.setBiometricEnabled(true);
        setIsBiometricEnabled(true);
      }
      return { requiresMfa: false };
    },
    [persist]
  );

  const verifyMfaLogin = useCallback(
    async (code: string, useBiometric = false) => {
      if (!mfaChallenge?.mfaToken) {
        throw new Error("No active MFA verification challenge.");
      }
      const result = await authApi.verifyMfa(mfaChallenge.mfaToken, code.trim());
      const tokenValue = result.token || result.accessToken;
      if (!tokenValue) {
        throw new Error("MFA verification did not return an access token.");
      }
      setMfaChallenge(null);
      await persist(tokenValue, result.user, result.refreshToken);
      if (useBiometric) {
        await SecureStorage.setBiometricEnabled(true);
        setIsBiometricEnabled(true);
      }
    },
    [mfaChallenge, persist]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      if (!name.trim()) throw new Error("Name is required.");
      if (!email.trim()) throw new Error("Email is required.");
      if (password.length < 12) throw new Error("Password must be at least 12 characters.");
      const hasUpper = /[A-Z]/.test(password);
      const hasLower = /[a-z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecial = /[^A-Za-z0-9]/.test(password);
      if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
        throw new Error("Password must contain uppercase, lowercase, number, and special character.");
      }

      const result = await authApi.register(name.trim(), email.trim(), password);
      const tokenValue = result.token || result.accessToken;
      if (!tokenValue) throw new Error("Registration response missing access token.");
      await persist(tokenValue, result.user, result.refreshToken);
    },
    [persist]
  );

  const logout = useCallback(async () => {
    if (token) {
      await authApi.logout(token).catch(() => {});
    }
    await SecureStorage.clearAll();
    setApiCompanyId(null);
    setCompanyId(null);
    setCompanies([]);
    setMfaChallenge(null);
    setToken(null);
    setUser(null);
    setIsBiometricEnabled(false);
  }, [token]);

  const switchCompany = useCallback((nextId: string) => {
    setApiCompanyId(nextId);
    setCompanyId(nextId);
  }, []);

  const enableBiometric = useCallback(async (enabled: boolean) => {
    await SecureStorage.setBiometricEnabled(enabled);
    setIsBiometricEnabled(enabled);
  }, []);

  const checkSession = useCallback(async () => {
    const expired = await SecureStorage.isSessionExpired();
    if (expired) {
      const renewed = await refreshSession();
      if (!renewed) {
        await logout();
        return false;
      }
    }
    await SecureStorage.updateLastActivity();
    return true;
  }, [logout, refreshSession]);

  if (!deviceSecure && !isLoading) {
    console.warn("[Security] Running on potentially compromised device");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        companyId,
        companies,
        mfaChallenge,
        isLoading,
        isBiometricEnabled,
        login,
        verifyMfaLogin,
        register,
        logout,
        switchCompany,
        refreshSession,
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
