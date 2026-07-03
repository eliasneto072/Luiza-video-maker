import { services } from '../lib/content';

/**
 * Seção "Serviços".
 *
 * Lista os tipos de trabalho que a Luiza realiza. A numeração aqui é
 * significativa: apresenta as frentes como um repertório claro, cada
 * linha revelando a descrição ao passar o mouse (desktop).
 */
export default function Services() {
  return (
    <section id="servicos" className="bg-paper py-[72px] md:py-32">
      <div className="max-w-[1200px] mx-auto px-[7vw] md:px-[5vw]">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-px bg-amber" />
          <span className="text-amber text-[11px] tracking-[0.18em] uppercase font-medium">
            O que eu faço
          </span>
        </div>
        <h2 className="font-serif font-light text-ink text-[clamp(32px,6vw,64px)] leading-[1.02] mb-10 md:mb-16">
          Serviços
        </h2>

        <div className="border-t border-ink/10">
          {services.map((s, i) => (
            <div
              key={s.title}
              className="group grid grid-cols-[44px_1fr] md:grid-cols-[80px_1fr_2fr] items-center gap-4 py-6 md:py-8 border-b border-ink/10 hover:bg-ink/[0.02] transition-colors"
            >
              <span className="font-serif text-amber/70 text-lg md:text-xl">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="font-serif text-ink text-xl md:text-3xl group-hover:text-amber transition-colors">
                {s.title}
              </h3>
              <p className="hidden md:block text-ink-soft text-[15px] leading-relaxed">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
