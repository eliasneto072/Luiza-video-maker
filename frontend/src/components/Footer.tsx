import { Link } from 'react-router-dom';
import { contact } from '../lib/content';

/**
 * Rodapé do site.
 *
 * Fecha a página com a marca e uma linha de contato essencial. Inclui um
 * acesso discreto ao painel administrativo — visível para a Luiza, mas
 * sem chamar a atenção dos visitantes.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-deep text-paper/50 px-[7vw] md:px-[5vw] py-8 md:py-9 flex flex-col md:flex-row items-center justify-center md:justify-between gap-3 text-center md:text-left border-t border-paper/10 text-xs tracking-[0.08em] uppercase">
      <span className="font-serif text-lg text-paper normal-case tracking-normal">
        Luiza<span className="text-amber">.</span>
      </span>
      <span>
        {contact.location} · {contact.whatsappDisplay}
      </span>
      <div className="flex items-center gap-4">
        <span>© {year} — Todos os direitos reservados</span>
        {/* Acesso discreto ao painel (para a Luiza) */}
        <Link
          to="/painel/login"
          className="text-paper/25 hover:text-amber transition-colors normal-case tracking-normal"
        >
          Área da Luiza
        </Link>
      </div>
    </footer>
  );
}