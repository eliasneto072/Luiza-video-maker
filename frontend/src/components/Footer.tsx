import { contact } from '../lib/content';

/**
 * Rodapé do site.
 * Fecha a página com a marca e uma linha de contato essencial.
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
      <span>© {year} — Todos os direitos reservados</span>
    </footer>
  );
}
