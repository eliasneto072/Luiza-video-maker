import { useEffect, useState } from 'react';
import { whatsappLink } from '../lib/content';

/**
 * Barra de navegação fixa.
 *
 * Começa transparente sobre o hero e ganha fundo escuro ao rolar. No
 * mobile, os links dão lugar a um botão de menu que abre a navegação.
 */
const links = [
  { href: '#sobre', label: 'Sobre' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#trabalhos', label: 'Trabalhos' },
  { href: '#instagram', label: 'Instagram' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 flex items-center justify-between transition-all duration-400 ${
        scrolled
          ? 'bg-ink-deep/90 backdrop-blur-md py-3.5 px-[5vw] shadow-[0_1px_0_rgba(244,240,234,0.08)]'
          : 'py-6 px-[5vw]'
      }`}
    >
      <a href="#top" className="font-serif font-medium text-[23px] text-paper tracking-[0.02em]">
        Luiza<span className="text-amber">.</span>
      </a>

      {/* Links desktop */}
      <div className="hidden md:flex gap-8 text-[13px] tracking-[0.06em] uppercase text-paper">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="hover:text-amber-light transition-colors">
            {l.label}
          </a>
        ))}
      </div>

      {/* CTA desktop */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden md:inline-block border border-paper/40 text-paper text-[12px] tracking-[0.06em] uppercase rounded-full px-6 py-2.5 hover:bg-amber hover:border-amber hover:text-ink-deep transition-all"
      >
        Vamos conversar
      </a>

      {/* Botão mobile */}
      <button
        onClick={() => setMenuOpen((v: boolean) => !v)}
        className="md:hidden text-paper text-[13px] tracking-[0.08em] uppercase"
        aria-label="Abrir menu"
      >
        {menuOpen ? 'Fechar' : 'Menu'}
      </button>

      {/* Menu mobile aberto */}
      {menuOpen && (
        <div className="absolute top-full left-0 w-full bg-ink-deep/95 backdrop-blur-md flex flex-col md:hidden border-t border-paper/10">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="px-[7vw] py-4 text-paper text-sm uppercase tracking-[0.06em] border-b border-paper/5"
            >
              {l.label}
            </a>
          ))}
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-[7vw] py-4 text-amber-light text-sm uppercase tracking-[0.06em]"
          >
            Vamos conversar →
          </a>
        </div>
      )}
    </nav>
  );
}
