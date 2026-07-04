import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { contact } from '../lib/content';
import type { InstagramPost } from '../lib/types';

/**
 * Seção "Instagram".
 *
 * Exibe os posts selecionados pela Luiza (via painel) numa grade elegante
 * no estilo do site: a imagem é a estrela e, ao passar o mouse, revela a
 * legenda e as curtidas; ao clicar, abre o post real no Instagram.
 *
 * Sem posts cadastrados (ou API indisponível), mostra quadros de reserva
 * texturizados, para a seção nunca aparecer vazia.
 */
export default function Instagram() {
  const instaUrl = `https://instagram.com/${contact.instagramMain}`;
  const [posts, setPosts] = useState<InstagramPost[] | null>(null);

  useEffect(() => {
    api
      .get('/instagram?active=true')
      .then((res: { data: { data: InstagramPost[] } }) => {
        setPosts(res.data.data);
      })
      .catch(() => setPosts([]));
  }, []);

  // Quantos quadros de reserva mostrar enquanto carrega ou se vazio.
  const placeholders = Array.from({ length: 6 });
  const hasPosts = posts && posts.length > 0;

  return (
    <section id="instagram" className="bg-paper py-[72px] md:py-32">
      <div className="max-w-[1200px] mx-auto px-[7vw] md:px-[5vw] text-center">
        <p className="text-amber text-[11px] tracking-[0.28em] uppercase font-medium mb-4">
          A maior vitrine
        </p>
        <h2 className="font-serif font-light text-ink text-[clamp(32px,6vw,64px)] leading-[1.02]">
          Acompanhe no Instagram
        </h2>
        <a
          href={instaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block font-serif italic text-amber text-lg md:text-xl mt-4 hover:text-amber-deep transition-colors"
        >
          @{contact.instagramMain}
        </a>

        {/* Grade de posts (Opção B: visual integrado) */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 mt-10">
          {hasPosts
            ? posts!.map((post: InstagramPost) => (
                <a
                  key={post.id}
                  href={post.postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-square overflow-hidden rounded-lg bg-ink-deep"
                >
                  {post.coverUrl && (
                    <img
                      src={post.coverUrl}
                      alt={post.caption ?? 'Post no Instagram'}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                      style={{ filter: 'grayscale(0.1)' }}
                    />
                  )}
                  {/* Ícone do Instagram */}
                  <span className="absolute top-3 right-3 text-paper/90 opacity-90">
                    <InstagramGlyph />
                  </span>
                  {/* Overlay com legenda e curtidas no hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex flex-col justify-end p-4 text-left">
                    {post.caption && (
                      <p className="text-paper text-xs md:text-sm leading-snug translate-y-2 group-hover:translate-y-0 transition-transform duration-400">
                        {post.caption}
                      </p>
                    )}
                    {post.likes && (
                      <p className="flex items-center gap-1.5 text-paper/90 text-xs mt-1.5">
                        <HeartGlyph /> {post.likes}
                      </p>
                    )}
                  </div>
                </a>
              ))
            : placeholders.map((_, i) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-lg bg-ink-deep"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-ink to-ink-deep" />
                  <div
                    className="absolute inset-0 opacity-[0.05]"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='60' height='60' filter='url(%23n)'/%3E%3C/svg%3E\")",
                    }}
                  />
                  <span className="absolute top-3 right-3 text-paper/40">
                    <InstagramGlyph />
                  </span>
                </div>
              ))}
        </div>

        <a
          href={instaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-10 border border-amber text-amber text-[13px] tracking-[0.06em] uppercase rounded-full px-8 py-3.5 hover:bg-amber hover:text-ink-deep transition-all"
        >
          Seguir no Instagram →
        </a>
      </div>
    </section>
  );
}

function InstagramGlyph() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function HeartGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 21l7.8-7.6 1-1a5.5 5.5 0 00-7.8-7.8L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1z" />
    </svg>
  );
}
