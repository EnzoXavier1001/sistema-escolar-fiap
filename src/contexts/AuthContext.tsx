// src/context/AuthContext.tsx
import type { ReactNode } from "react";

import { useState, useEffect, createContext } from "react";

import { UserService } from "src/services/user";

interface User {
  idProfessor: number;
  nomeProfessor: string;
  emailProfessor: string;
}

interface AuthContextProps {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextProps>({} as AuthContextProps);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("@app:user");
    const storedToken = localStorage.getItem("@app:token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await UserService.auth({
      emailProfessor: email, // precisa ser emailProfessor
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
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
