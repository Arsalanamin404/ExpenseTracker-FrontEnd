import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { authApi, getUser, getToken, setUser as setStoredUser, setToken, type User } from "./api";

interface AuthCtx {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTok] = useState<string | null>(null);
  const [user, setUserState] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setTok(getToken());
    setUserState(getUser());
    setIsReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);

    setTok(result.token);
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    await authApi.register(fullName, email, password);
  }, []);

  const logout = useCallback(() => {
    authApi.logout();

    setTok(null);
    setUserState(null);

    setToken(null);
    setStoredUser(null);
  }, []);

  return (
    <Ctx.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isReady,
        login,
        register,
        logout,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const value = useContext(Ctx);

  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return value;
}
