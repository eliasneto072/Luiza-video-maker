import { useEffect, useState } from 'react';
import heroPhoto from '../assets/luiza-hero.jpg';

/**
 * Hero — a tela de abertura.
 *
 * Recria o visor de uma câmera em gravação: cantoneiras de enquadramento,
 * indicador "REC" piscando, timecode correndo a 24fps e a foto da Luiza
 * emergindo do escuro à direita. É a assinatura visual do site: quem
 * chega vê o mundo pela lente dela.
 */
function useTimecode() {
  const [tc, setTc] = useState('00:00:00:00');
  useEffect(() => {
    let frame = 0;
    const id = setInterval(() => {
      frame = (frame + 1) % (24 * 60 * 60 * 24);
      const fr = frame % 24;
      const s = Math.floor(frame / 24) % 60;
      const m = Math.floor(frame / 1440) % 60;
      const hh = Math.floor(frame / 86400);
      setTc([hh, m, s, fr].map((n) => String(n).padStart(2, '0')).join(':'));
    }, 1000 / 24);
    return () => clearInterval(id);
  }, []);
  return tc;
}

export default function Hero() {
  const tc = useTimecode();

  return (
    <header id="top" className="relative h-screen overflow-hidden bg-ink-deep">
      {/* Luz dourada de estúdio + vinheta */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 65% at 72% 18%, rgba(184,134,11,.16) 0%, rgba(184,134,11,.05) 38%, transparent 65%), radial-gradient(ellipse 70% 55% at 15% 88%, rgba(184,134,11,.07) 0%, transparent 55%)',
        }}
      />

      {/* Foto da Luiza (direita), fundida ao escuro */}
      <div className="hero-photo-wrap absolute top-0 right-0 bottom-0 w-full md:w-[44%] z-0 overflow-hidden animate-photoIn">
        <img
          src={heroPhoto}
          alt="Luiza segurando sua câmera"
          className="w-full h-full object-cover object-[35%_16%] md:object-[35%_16%]"
          style={{ filter: 'grayscale(.1) contrast(1.06) brightness(.97)' }}
        />
        {/* Gradiente que funde a foto no fundo (varia entre mobile e desktop via classes) */}
        <div className="absolute inset-0 hero-photo-fade" />
      </div>

      {/* Grain de filme */}
      <div
        className="absolute inset-0 z-[1] opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.9'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Viewfinder: cantoneiras + REC + timecode */}
      <div className="absolute inset-[clamp(18px,4vw,44px)] md:inset-[clamp(18px,4vw,44px)] z-[2] pointer-events-none opacity-0 animate-[fadeUp_1.4s_0.5s_forwards]">
        {/* cantoneiras */}
        <i className="absolute top-0 left-0 w-[clamp(22px,3vw,34px)] h-[clamp(22px,3vw,34px)] border-[1.5px] border-paper/35 border-r-0 border-b-0" />
        <i className="absolute top-0 right-0 w-[clamp(22px,3vw,34px)] h-[clamp(22px,3vw,34px)] border-[1.5px] border-paper/35 border-l-0 border-b-0" />
        <i className="absolute bottom-0 left-0 w-[clamp(22px,3vw,34px)] h-[clamp(22px,3vw,34px)] border-[1.5px] border-paper/35 border-r-0 border-t-0" />
        <i className="absolute bottom-0 right-0 w-[clamp(22px,3vw,34px)] h-[clamp(22px,3vw,34px)] border-[1.5px] border-paper/35 border-l-0 border-t-0" />
      </div>

      {/* REC e timecode — posições distintas em mobile e desktop */}
      <div className="absolute z-[3] pointer-events-none top-[70px] left-[7vw] md:top-[clamp(10px,1.8vw,18px)] md:left-[clamp(12px,2vw,22px)] flex items-center gap-2 text-[10px] md:text-[clamp(10px,1.1vw,12px)] tracking-[0.22em] md:tracking-[0.26em] text-paper/75 font-medium">
        <span className="w-[7px] h-[7px] md:w-[9px] md:h-[9px] rounded-full bg-[#e05545] animate-blink" />
        REC
      </div>
      <div className="absolute z-[3] pointer-events-none top-[70px] right-[7vw] md:top-[clamp(10px,1.8vw,18px)] md:right-[clamp(12px,2vw,22px)] text-[10px] md:text-[clamp(10px,1.1vw,12px)] tracking-[0.16em] md:tracking-[0.2em] text-paper/50 tabular-nums">
        {tc}
      </div>

      {/* Conteúdo do hero */}
      <div className="absolute inset-0 flex flex-col justify-center md:justify-center px-[7vw] md:px-[5vw] z-[2] pb-[19vh] md:pb-0 justify-end md:justify-center">
        <p className="text-amber text-[10.5px] md:text-xs tracking-[0.28em] uppercase mb-[18px] font-medium">
          Videomaker &amp; Storymaker · João Pessoa
        </p>
        <h1 className="font-serif font-light text-paper leading-[0.94] tracking-[-0.02em] max-w-[14ch] text-[clamp(44px,13.5vw,148px)] md:text-[clamp(52px,10vw,148px)] [text-shadow:0_2px_30px_rgba(0,0,0,0.35)]">
          Tudo que minha <em className="italic text-amber-light">câmera</em> proporcionar.
        </h1>
        <p className="text-paper/[0.88] md:text-paper/85 text-[15.5px] md:text-[clamp(15px,1.6vw,19px)] leading-[1.6] mt-[22px] md:mt-[30px] max-w-full md:max-w-[48ch]">
          Histórias filmadas com olhar cinematográfico — casamentos, marcas e momentos que merecem
          ser eternizados em movimento.
        </p>
      </div>

      {/* Indicador de rolagem */}
      <div className="absolute left-[7vw] md:left-[5vw] bottom-[3.5vh] md:bottom-[5vh] z-[3] flex items-center gap-3 text-paper/60">
        <span className="w-8 h-12 md:w-9 md:h-14 rounded-full border border-paper/25 flex items-start justify-center pt-2">
          <span className="w-1 h-1 rounded-full bg-paper/60 animate-bounce" />
        </span>
        <span className="text-[10px] tracking-[0.18em] uppercase">Role para descobrir</span>
      </div>
    </header>
  );
}
