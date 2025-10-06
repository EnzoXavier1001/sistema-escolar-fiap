import type { ReactNode} from "react";

import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, createContext } from "react";

import { UserService } from "src/services/user";

interface User {
  idProfessor: number;
  nomeProfessor: string;
  emailProfessor: string;
}

interface TokenPayload {
  exp: number; // tempo de expiração (em segundos)
  sub: string; // opcional — ID do usuário
}

interface AuthContextProps {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isTokenValid: () => boolean;
}

export const AuthContext = createContext<AuthContextProps>({} as AuthContextProps);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("@app:user");
    const storedToken = localStorage.getItem("@app:token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);

      // Se o token estiver expirado, desloga automaticamente
      if (!isTokenValid(storedToken)) {
        logout();
      }
    }
  }, []);

  function isTokenValid(currentToken?: string | null) {
    const activeToken = currentToken ?? token;
    if (!activeToken) return false;

    try {
      const decoded = jwtDecode<TokenPayload>(activeToken);
      const now = Date.now() / 1000; // tempo atual em segundos
      return decoded.exp > now;
    } catch {
      return false;
    }
  }

  const login = async (email: string, password: string) => {
    const { data } = await UserService.auth({
      emailProfessor: email,
      password,
    });

    setUser(data.user);
    setToken(data.token);

    localStorage.setItem("@app:user", JSON.stringify(data.user));
    localStorage.setItem("@app:token", data.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("@app:user");
    localStorage.removeItem("@app:token");
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token && isTokenValid(),
        isTokenValid,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
