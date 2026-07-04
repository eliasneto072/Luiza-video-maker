import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { testimonials as fallbackData } from '../lib/content';
import type { Testimonial } from '../lib/types';

/**
 * Seção "Depoimentos".
 *
 * Busca os depoimentos ativos da API. Sem nenhum cadastrado (ou API
 * indisponível), usa exemplos de reserva para não aparecer vazio.
 */
type Item = Pick<Testimonial, 'author' | 'role' | 'content'>;

export default function Testimonials() {
  const [items, setItems] = useState<Item[]>(fallbackData);

  useEffect(() => {
    api
      .get('/testimonials?active=true')
      .then((res: { data: { data: Testimonial[] } }) => {
        if (res.data.data.length > 0) {
          setItems(res.data.data);
        }
      })
      .catch(() => {
        // Mantém os exemplos de reserva em caso de erro.
      });
  }, []);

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
          {items.map((t: Item, i: number) => (
            <div
              key={i}
              className="bg-paper rounded-xl p-7 md:p-8 border border-ink/5 flex flex-col"
            >
              <span className="font-serif text-amber text-5xl leading-none mb-4">&ldquo;</span>
              <p className="text-ink-soft text-[15px] leading-relaxed flex-1">{t.content}</p>
              <div className="mt-6 pt-5 border-t border-ink/10">
                <p className="font-serif text-ink text-lg">{t.author}</p>
                {t.role && (
                  <p className="text-amber text-xs tracking-[0.12em] uppercase mt-1">{t.role}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
