import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  login as loginApi,
  register as registerApi,
  type AuthResponse,
  type LoginRequest,
  type RegisterRequest,
} from "../api/auth";

const STORAGE_KEY = "inventory_auth";

interface AuthContextType {
  auth: AuthResponse | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function readStoredAuth(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [auth, setAuth] = useState<AuthResponse | null>(
    readStoredAuth
  );

  useEffect(() => {
    const handleExpired = () => {
      setAuth(null);
    };

    window.addEventListener("auth:expired", handleExpired);

    return () => {
      window.removeEventListener(
        "auth:expired",
        handleExpired
      );
    };
  }, []);

  async function login(data: LoginRequest) {
    const result = await loginApi(data);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result)
    );

    setAuth(result);
  }

  async function register(data: RegisterRequest) {
    const result = await registerApi(data);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result)
    );

    setAuth(result);
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  }

  return (
    <AuthContext.Provider
      value={{
        auth,
        isAuthenticated: !!auth?.token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
