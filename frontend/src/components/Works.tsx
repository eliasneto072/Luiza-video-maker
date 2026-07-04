import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Portfolio } from '../lib/types';

/**
 * Seção "Trabalhos" — o portfólio.
 *
 * Busca os trabalhos ativos da API. Se ainda não houver nenhum
 * cadastrado (ou a API estiver indisponível), exibe exemplos como
 * espaço reservado, para que o site nunca apareça vazio.
 */

// Exemplos de reserva, usados enquanto não há trabalhos cadastrados.
const fallback = [
  { id: 'f1', title: 'O sim de Marina & João', category: 'Casamento', coverUrl: null, videoUrl: null },
  { id: 'f2', title: 'Residência V.', category: 'Imobiliário', coverUrl: null, videoUrl: null },
  { id: 'f3', title: 'Best Friend', category: 'Petshop', coverUrl: null, videoUrl: null },
  { id: 'f4', title: 'Classe 2025', category: 'Formatura', coverUrl: null, videoUrl: null },
];

/** Alterna larguras para um mosaico agradável (7/5, 5/7...). */
const spans = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7'];

type WorkItem = Pick<Portfolio, 'id' | 'title' | 'category' | 'coverUrl' | 'videoUrl'>;

export default function Works() {
  const [works, setWorks] = useState<WorkItem[]>(fallback);

  useEffect(() => {
    api
      .get('/portfolio?active=true')
      .then((res: { data: { data: Portfolio[] } }) => {
        if (res.data.data.length > 0) {
          setWorks(res.data.data);
        }
      })
      .catch(() => {
        // Mantém os exemplos de reserva em caso de erro.
      });
  }, []);

  return (
    <section id="trabalhos" className="bg-paper-2 py-[72px] md:py-32">
      <div className="max-w-[1200px] mx-auto px-[7vw] md:px-[5vw]">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-px bg-amber" />
          <span className="text-amber text-[11px] tracking-[0.18em] uppercase font-medium">
            Trabalhos em destaque
          </span>
        </div>
        <h2 className="font-serif font-light text-ink text-[clamp(32px,6vw,64px)] leading-[1.02] mb-10 md:mb-14">
          Histórias que já <em className="italic text-amber">filmei</em>.
        </h2>

        <div className="grid md:grid-cols-12 gap-4 md:gap-5">
          {works.map((w: WorkItem, i: number) => {
            const span = spans[i % spans.length];
            const inner = (
              <>
                {/* Capa (imagem real) ou espaço reservado texturizado */}
                {w.coverUrl ? (
                  <img
                    src={w.coverUrl}
                    alt={w.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-br from-ink to-ink-deep opacity-90" />
                    <div
                      className="absolute inset-0 opacity-[0.04]"
                      style={{
                        backgroundImage:
                          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='80' height='80' filter='url(%23n)'/%3E%3C/svg%3E\")",
                      }}
                    />
                  </>
                )}
                {/* Escurecimento para leitura do texto */}
                <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/80 via-transparent to-transparent" />
                {/* Ícone de play */}
                <div className="absolute top-5 right-5 w-10 h-10 rounded-full border border-paper/60 flex items-center justify-center group-hover:bg-amber group-hover:border-amber transition-all">
                  <span className="ml-0.5 border-l-[10px] border-l-paper border-y-[6px] border-y-transparent group-hover:border-l-ink-deep transition-colors" />
                </div>
                {/* Legenda */}
                <div className="absolute bottom-0 left-0 p-5 md:p-6">
                  <p className="text-amber-light text-[10px] tracking-[0.16em] uppercase mb-1">
                    {w.category}
                  </p>
                  <p className="font-serif text-paper text-xl md:text-2xl">{w.title}</p>
                </div>
              </>
            );

            const classes = `group relative overflow-hidden rounded-md bg-ink-deep aspect-[16/10] ${span}`;

            // Com link de vídeo, o card vira um link clicável.
            return w.videoUrl ? (
              <a
                key={w.id}
                href={w.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${classes} cursor-pointer`}
              >
                {inner}
              </a>
            ) : (
              <div key={w.id} className={classes}>
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
