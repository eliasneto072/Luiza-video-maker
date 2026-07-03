import { useState, FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

/**
 * Tela de login do painel.
 *
 * Acesso restrito à Luiza. Mantém a identidade Cinema Noir e dá retorno
 * claro em caso de credenciais incorretas.
 */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/painel/mensagens');
    } catch {
      setError('E-mail ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink-deep flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Marca */}
        <div className="text-center mb-10">
          <h1 className="font-serif font-light text-paper text-4xl">
            Luiza<span className="text-amber">.</span>
          </h1>
          <p className="text-paper/45 text-[11px] tracking-[0.22em] uppercase mt-3">
            Painel de gestão
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-[12px] tracking-[0.14em] uppercase text-paper/55 mb-2.5">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-paper/5 border border-paper/15 rounded-lg px-4 py-3.5 text-paper text-base placeholder:text-paper/30 focus:outline-none focus:border-amber transition-colors"
            />
          </div>
          <div>
            <label className="block text-[12px] tracking-[0.14em] uppercase text-paper/55 mb-2.5">
              Senha
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-paper/5 border border-paper/15 rounded-lg px-4 py-3.5 text-paper text-base placeholder:text-paper/30 focus:outline-none focus:border-amber transition-colors"
            />
          </div>

          {error && <p className="text-[#e0857a] text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber text-ink-deep font-medium rounded-full py-3.5 mt-2 hover:bg-amber-light transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="text-center text-paper/30 text-xs mt-10">
          Acesso exclusivo da administradora.
        </p>
      </div>
    </main>
  );
}
