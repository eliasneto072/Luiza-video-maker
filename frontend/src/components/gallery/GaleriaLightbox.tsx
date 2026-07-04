import { useEffect, useState, useCallback, TouchEvent } from 'react';
import { galleryApi } from '../../lib/galleryApi';
import type { GalleryPublicFile } from '../../lib/types';

/**
 * Visualização em tela cheia (lightbox).
 *
 * Mostra a foto ou vídeo em tamanho grande, com navegação entre os
 * arquivos. No mobile, aceita gesto de arrastar (swipe) para trocar de
 * item. O botão de download individual fica em destaque — é a ação que o
 * cliente mais quer no celular.
 */
export default function GaleriaLightbox({
  files,
  index,
  slug,
  onClose,
  onNavigate,
}: {
  files: GalleryPublicFile[];
  index: number;
  slug: string;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const file = files[index];
  const [downloading, setDownloading] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const goPrev = useCallback(() => {
    onNavigate((index - 1 + files.length) % files.length);
  }, [index, files.length, onNavigate]);

  const goNext = useCallback(() => {
    onNavigate((index + 1) % files.length);
  }, [index, files.length, onNavigate]);

  // Navegação por teclado (desktop).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, goPrev, goNext]);

  // Swipe no mobile.
  function handleTouchStart(e: TouchEvent) {
    setTouchStart(e.touches[0].clientX);
  }
  function handleTouchEnd(e: TouchEvent) {
    if (touchStart === null) return;
    const delta = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 50) {
      if (delta > 0) goPrev();
      else goNext();
    }
    setTouchStart(null);
  }

  async function download() {
    setDownloading(true);
    try {
      const res = await galleryApi.get(`/g/${slug}/download/${file.id}`);
      // O backend devolve uma URL temporária de download.
      const url = res.data.data.url as string;
      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName;
      a.click();
    } catch {
      alert('Não foi possível baixar agora. Tente novamente.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-ink-deep/95 z-50 flex flex-col">
      {/* Barra superior */}
      <div className="flex items-center justify-between px-4 md:px-6 py-4 text-paper">
        <span className="text-sm text-paper/60">
          {index + 1} / {files.length}
        </span>
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full hover:bg-paper/10 flex items-center justify-center text-2xl"
          aria-label="Fechar"
        >
          ×
        </button>
      </div>

      {/* Mídia */}
      <div
        className="flex-1 flex items-center justify-center px-2 md:px-16 overflow-hidden select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {file.type === 'VIDEO' ? (
          <video
            src={file.url}
            controls
            autoPlay
            className="max-w-full max-h-full rounded-lg"
          />
        ) : (
          <img
            src={file.url}
            alt={file.fileName}
            className="max-w-full max-h-full object-contain rounded-lg"
          />
        )}
      </div>

      {/* Setas de navegação (desktop) */}
      {files.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-paper/10 hover:bg-paper/20 items-center justify-center text-paper text-2xl"
            aria-label="Anterior"
          >
            ‹
          </button>
          <button
            onClick={goNext}
            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-paper/10 hover:bg-paper/20 items-center justify-center text-paper text-2xl"
            aria-label="Próximo"
          >
            ›
          </button>
        </>
      )}

      {/* Barra inferior: download em destaque */}
      <div className="px-4 md:px-6 py-5 flex items-center justify-center gap-4">
        <button
          onClick={download}
          disabled={downloading}
          className="bg-amber text-ink-deep font-medium rounded-full px-8 py-3.5 hover:bg-amber-light transition-colors disabled:opacity-60 flex items-center gap-2"
        >
          {downloading ? 'Baixando…' : `↓ Baixar ${file.type === 'VIDEO' ? 'vídeo' : 'foto'}`}
        </button>
      </div>

      {/* Dica de swipe (mobile) */}
      {files.length > 1 && (
        <p className="md:hidden text-center text-paper/40 text-xs pb-4">
          Arraste para o lado para navegar
        </p>
      )}
    </div>
  );
}
