import { stats } from '../lib/content';

/**
 * Seção "Sobre" — quem está atrás da câmera.
 *
 * Apresentação da Luiza em texto, sem foto (a presença dela já foi
 * estabelecida no hero). Fecha com os números que dão credibilidade.
 */
export default function About() {
  return (
    <section id="sobre" className="bg-paper py-[72px] md:py-32">
      <div className="max-w-[1200px] mx-auto px-[7vw] md:px-[5vw]">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-px bg-amber" />
          <span className="text-amber text-[11px] tracking-[0.18em] uppercase font-medium">
            Quem está atrás da câmera
          </span>
        </div>

        <h2 className="font-serif font-light text-ink text-[clamp(32px,6vw,64px)] leading-[1.02] tracking-[-0.01em] max-w-[18ch]">
          Eu sou a <em className="italic text-amber">Luiza</em> — e eu filmo emoção.
        </h2>

        <div className="grid md:grid-cols-2 gap-8 md:gap-16 mt-10 md:mt-14 max-w-4xl">
          <p className="text-ink-soft text-base md:text-lg leading-relaxed">
            Videomaker e storymaker baseada em João Pessoa, transformo cada projeto em uma narrativa
            visual. Da imobiliária ao altar, do pet ao palco de formatura, meu trabalho é capturar a
            verdade de cada momento.
          </p>
          <div>
            <p className="text-ink-soft text-base md:text-lg leading-relaxed">
              Uno técnica de cinema e sensibilidade para contar a sua história do jeito que ela
              merece ser contada.
            </p>
            <p className="font-serif italic text-ink text-xl md:text-2xl mt-6">— Luiza</p>
          </div>
        </div>

        {/* Números */}
        <div className="flex gap-6 md:gap-14 mt-14 md:mt-20 pt-10 border-t border-ink/10 flex-wrap">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="font-serif text-amber text-[38px] md:text-6xl leading-none">
                {s.value}
              </div>
              <div className="text-ink-soft text-xs tracking-[0.14em] uppercase mt-2">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
