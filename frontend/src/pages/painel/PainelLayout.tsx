import { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

/**
 * Moldura do painel.
 *
 * Cabeçalho com a marca, navegação entre as seções (Mensagens e
 * Galerias) e ação de sair. O conteúdo de cada seção é renderizado na
 * área principal. Responsivo: a navegação vira uma barra horizontal no
 * mobile.
 */
const navItems = [
  { to: '/painel/mensagens', label: 'Mensagens' },
  { to: '/painel/galerias', label: 'Galerias' },
  { to: '/painel/trabalhos', label: 'Trabalhos' },
  { to: '/painel/depoimentos', label: 'Depoimentos' },
  { to: '/painel/instagram', label: 'Instagram' },
];

export default function PainelLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/painel/login');
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Cabeçalho */}
      <header className="bg-ink-deep text-paper">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <span className="font-serif text-xl">
              Luiza<span className="text-amber">.</span>
            </span>
            <nav className="flex gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }: { isActive: boolean }) =>
                    `px-4 py-2 rounded-full text-sm transition-colors ${
                      isActive
                        ? 'bg-amber text-ink-deep font-medium'
                        : 'text-paper/70 hover:text-paper hover:bg-paper/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:block text-paper/50 text-sm">
              {user?.name}
            </span>
            <button
              onClick={handleLogout}
              className="text-paper/60 hover:text-paper text-sm border border-paper/20 rounded-full px-4 py-1.5 hover:border-paper/40 transition-colors"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="max-w-6xl mx-auto px-5 md:px-8 py-8 md:py-12">{children}</main>
    </div>
  );
}
