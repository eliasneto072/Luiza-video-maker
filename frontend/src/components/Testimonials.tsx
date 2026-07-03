import { testimonials } from '../lib/content';

/**
 * Seção "Depoimentos".
 *
 * O que os clientes dizem, em cartões sóbrios. A voz de quem já viveu a
 * experiência é a prova social mais forte da página.
 */
export default function Testimonials() {
  return (
    <section className="bg-paper-2 py-[72px] md:py-32">
      <div className="max-w-[1200px] mx-auto px-[7vw] md:px-[5vw]">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-px bg-amber" />
          <span className="text-amber text-[11px] tracking-[0.18em] uppercase font-medium">
            Feedbacks
          </span>
        </div>
        <h2 className="font-serif font-light text-ink text-[clamp(32px,6vw,64px)] leading-[1.02] mb-10 md:mb-16 max-w-[16ch]">
          O que dizem de quem confiou.
        </h2>

        <div className="grid md:grid-cols-3 gap-5 md:gap-6">
          {testimonials.map((t) => (
            <div
              key={t.author}
              className="bg-paper rounded-xl p-7 md:p-8 border border-ink/5 flex flex-col"
            >
              <span className="font-serif text-amber text-5xl leading-none mb-4">&ldquo;</span>
              <p className="text-ink-soft text-[15px] leading-relaxed flex-1">{t.content}</p>
              <div className="mt-6 pt-5 border-t border-ink/10">
                <p className="font-serif text-ink text-lg">{t.author}</p>
                <p className="text-amber text-xs tracking-[0.12em] uppercase mt-1">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
