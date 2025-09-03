import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';

// Interface para os dados que extraímos do token
interface DecodedToken {
    userId: number;
    // Adicione outras propriedades do token se houver (ex: exp, iat)
}

// 1. ATUALIZAMOS A INTERFACE para incluir o userId
interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  userId: number | null; // <-- NOVO
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Este é o nosso Provedor. Ele vai "abraçar" toda a nossa aplicação
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  // 2. ADICIONAMOS O ESTADO PARA O userId
  const [userId, setUserId] = useState<number | null>(null);

  // Usamos useCallback para evitar recriações desnecessárias da função
  const handleTokenChange = useCallback((currentToken: string | null) => {
    setToken(currentToken);
    if (currentToken) {
        try {
            const decoded: DecodedToken = jwtDecode(currentToken);
            setUserId(decoded.userId);
            localStorage.setItem('token', currentToken);
        } catch (error) {
            console.error("Token inválido ao tentar decodificar:", error);
            setUserId(null);
            localStorage.removeItem('token');
        }
    } else {
        setUserId(null);
        localStorage.removeItem('token');
    }
  }, []);

  // 3. ATUALIZAMOS O useEffect para usar a nova função
  // Checa se já existe um token no localStorage quando a app carrega
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      handleTokenChange(storedToken);
    }
  }, [handleTokenChange]);

  // 4. ATUALIZAMOS AS FUNÇÕES login E logout
  const login = (newToken: string) => {
    handleTokenChange(newToken);
  };

  const logout = () => {
    handleTokenChange(null);
  };

  const isAuthenticated = !!token;

  return (
    // 5. ADICIONAMOS userId AO VALOR DO CONTEXTO
    <AuthContext.Provider value={{ token, isAuthenticated, userId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 6. MANTEMOS APENAS A VERSÃO CORRETA E PADRÃO DO HOOK useAuth
// Hook customizado para facilitar o uso do nosso contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}