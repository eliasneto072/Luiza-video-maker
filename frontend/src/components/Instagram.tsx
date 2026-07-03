import { contact } from '../lib/content';

/**
 * Seção "Instagram".
 *
 * Convida a seguir o trabalho da Luiza, com um mosaico que remete ao
 * feed. Os quadros são espaços reservados até a integração com os posts
 * reais; o botão leva ao perfil.
 */
export default function Instagram() {
  const instaUrl = `https://instagram.com/${contact.instagramMain}`;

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

        {/* Mosaico */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 md:gap-3 mt-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="relative aspect-square overflow-hidden rounded bg-ink-deep group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-ink to-ink-deep" />
              <div
                className="absolute inset-0 opacity-[0.05]"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='60' height='60' filter='url(%23n)'/%3E%3C/svg%3E\")",
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-ink-deep/40">
                <span className="text-paper text-2xl">→</span>
              </div>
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
