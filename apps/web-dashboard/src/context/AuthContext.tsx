import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { UserDto, LoginRequestDto, RegisterRequestDto } from "@disaster-platform/shared-types";
import { getStoredToken, setStoredToken } from "../api/client";
import { loginRequest, registerRequest, fetchCurrentUser } from "../api/auth.api";

interface AuthContextValue {
  user: UserDto | null;
  loading: boolean;
  login: (payload: LoginRequestDto) => Promise<void>;
  register: (payload: RegisterRequestDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    fetchCurrentUser()
      .then(setUser)
      .catch(() => setStoredToken(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (payload: LoginRequestDto) => {
    const response = await loginRequest(payload);
    setStoredToken(response.accessToken);
    setUser(response.user);
  };

  const register = async (payload: RegisterRequestDto) => {
    const response = await registerRequest(payload);
    setStoredToken(response.accessToken);
    setUser(response.user);
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
