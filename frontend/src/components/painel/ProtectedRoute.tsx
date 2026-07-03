import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

/**
 * Protege rotas privadas do painel.
 *
 * Enquanto valida a sessão, mostra um estado de carregamento discreto.
 * Sem usuária autenticada, redireciona para o login.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-ink-deep flex items-center justify-center">
        <p className="text-paper/50 text-sm tracking-wide">Carregando…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/painel/login" replace />;
  }

  return <>{children}</>;
}
