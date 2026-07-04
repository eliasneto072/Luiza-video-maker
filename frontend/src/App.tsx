import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './lib/auth';
import ProtectedRoute from './components/painel/ProtectedRoute';
import HomePage from './pages/HomePage';
import GaleriaPage from './pages/GaleriaPage';
import LoginPage from './pages/painel/LoginPage';
import MensagensPage from './pages/painel/MensagensPage';
import GaleriasPage from './pages/painel/GaleriasPage';
import TrabalhosPage from './pages/painel/TrabalhosPage';
import DepoimentosPage from './pages/painel/DepoimentosPage';
import InstagramPage from './pages/painel/InstagramPage';

/**
 * Estrutura de rotas do site.
 *
 * Três frentes convivem no mesmo app:
 *   /                   → site público (portfólio da Luiza)
 *   /painel/login       → login do painel
 *   /painel/mensagens   → gestão de mensagens (protegida)
 *   /painel/galerias    → gestão de galerias (protegida)
 *   /g/:slug            → galeria do cliente (link + senha) — em breve
 *
 * O AuthProvider envolve tudo para que o estado de autenticação esteja
 * disponível nas rotas do painel.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Site público */}
          <Route path="/" element={<HomePage />} />

          {/* Galeria do cliente (link + senha) */}
          <Route path="/g/:slug" element={<GaleriaPage />} />

          {/* Painel */}
          <Route path="/painel/login" element={<LoginPage />} />
          <Route
            path="/painel/mensagens"
            element={
              <ProtectedRoute>
                <MensagensPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/painel/galerias"
            element={
              <ProtectedRoute>
                <GaleriasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/painel/trabalhos"
            element={
              <ProtectedRoute>
                <TrabalhosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/painel/depoimentos"
            element={
              <ProtectedRoute>
                <DepoimentosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/painel/instagram"
            element={
              <ProtectedRoute>
                <InstagramPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
