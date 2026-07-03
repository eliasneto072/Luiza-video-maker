import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { api, setAdminToken, getAdminToken } from './api';
import type { User } from './types';

/**
 * Contexto de autenticação do painel.
 *
 * Guarda a usuária logada e o estado de carregamento inicial (enquanto
 * valida um token salvo). Expõe as ações de login e logout. O token é
 * persistido no armazenamento local pelo módulo de api.
 */
interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Ao montar, se houver token salvo, valida buscando a sessão atual.
  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res: { data: { data: User } }) => setUser(res.data.data))
      .catch(() => {
        // Token inválido/expirado: limpa.
        setAdminToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedUser } = res.data.data;
    setAdminToken(token);
    setUser(loggedUser);
  }

  function logout() {
    setAdminToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Hook para acessar o contexto de autenticação. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return ctx;
}
