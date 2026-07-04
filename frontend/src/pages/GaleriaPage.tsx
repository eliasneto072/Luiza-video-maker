import { useEffect, useState, useCallback, FormEvent, ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';
import { galleryApi, setGalleryToken } from '../lib/galleryApi';
import type {
  GalleryPublicInfo,
  GalleryPublicContent,
  GalleryPublicFile,
} from '../lib/types';
import GaleriaLightbox from '../components/gallery/GaleriaLightbox';

/**
 * Página da galeria do cliente (/g/:slug).
 *
 * Fluxo: primeiro busca as informações básicas (título, quantidade). Se a
 * galeria existe e está válida, mostra a tela de senha. Ao desbloquear,
 * carrega as fotos e vídeos e exibe a grade, com visualização em tela
 * cheia e downloads (individual e em ZIP).
 *
 * Toda a experiência é caprichada no mobile — é onde o cliente costuma
 * abrir o link que a Luiza enviou.
 */
export default function GaleriaPage() {
  const { slug = '' } = useParams();

  const [info, setInfo] = useState<GalleryPublicInfo | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [content, setContent] = useState<GalleryPublicContent | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Busca as informações básicas da galeria ao entrar.
  useEffect(() => {
    galleryApi
      .get(`/g/${slug}`)
      .then((res: { data: { data: GalleryPublicInfo } }) => setInfo(res.data.data))
      .catch(() => setNotFound(true));
  }, [slug]);

  const handleUnlocked = useCallback((data: GalleryPublicContent) => {
    setContent(data);
  }, []);

  if (notFound) {
    return <GaleriaMessage title="Galeria não encontrada" text="O link pode estar incorreto ou a galeria expirou." />;
  }

  if (!info) {
    return <GaleriaMessage title="Carregando…" text="Um instante." />;
  }

  // Ainda não desbloqueada: mostra a tela de senha.
  if (!content) {
    return <UnlockScreen slug={slug} info={info} onUnlocked={handleUnlocked} />;
  }

  // Desbloqueada: mostra a galeria.
  return (
    <>
      <GalleryContent
        slug={slug}
        content={content}
        onOpen={(i: number) => setLightboxIndex(i)}
      />
      {lightboxIndex !== null && (
        <GaleriaLightbox
          files={content.files}
          index={lightboxIndex}
          slug={slug}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(i: number) => setLightboxIndex(i)}
        />
      )}
    </>
  );
}

/* ---------- Tela de senha ---------- */

function UnlockScreen({
  slug,
  info,
  onUnlocked,
}: {
  slug: string;
  info: GalleryPublicInfo;
  onUnlocked: (data: GalleryPublicContent) => void;
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await galleryApi.post(`/g/${slug}/unlock`, { password });
      setGalleryToken(res.data.data.token);
      // Com o token definido, carrega os arquivos.
      const filesRes = await galleryApi.get(`/g/${slug}/files`);
      onUnlocked(filesRes.data.data);
    } catch {
      setError('Senha incorreta. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink-deep flex items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <p className="text-amber text-[11px] tracking-[0.22em] uppercase mb-5">
          Galeria privada
        </p>
        <h1 className="font-serif font-light text-paper text-3xl md:text-4xl leading-tight">
          {info.title}
        </h1>
        <p className="text-paper/50 text-sm mt-3">
          {info.totalFiles} arquivo(s) · para {info.clientName}
        </p>

        <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-4">
          <input
            type="password"
            required
            value={password}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            placeholder="Digite a senha de acesso"
            className="w-full bg-paper/5 border border-paper/15 rounded-lg px-4 py-4 text-paper text-base text-center placeholder:text-paper/30 focus:outline-none focus:border-amber transition-colors"
            autoFocus
          />
          {error && <p className="text-[#e0857a] text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber text-ink-deep font-medium rounded-full py-4 hover:bg-amber-light transition-colors disabled:opacity-60"
          >
            {loading ? 'Abrindo…' : 'Acessar galeria'}
          </button>
        </form>

        <p className="text-paper/30 text-xs mt-8">
          Recebeu este link da Luiza? A senha foi enviada junto.
        </p>
      </div>
    </main>
  );
}

/* ---------- Conteúdo da galeria (grade) ---------- */

function GalleryContent({
  slug,
  content,
  onOpen,
}: {
  slug: string;
  content: GalleryPublicContent;
  onOpen: (index: number) => void;
}) {
  const [downloadingAll, setDownloadingAll] = useState(false);

  const expires = new Date(content.expiresAt);
  const daysLeft = Math.ceil((expires.getTime() - Date.now()) / 86400000);
  const hasPhotos = content.files.some((f) => f.type === 'PHOTO');

  async function downloadAll() {
    setDownloadingAll(true);
    try {
      // Abre o ZIP numa nova aba (o backend faz stream do arquivo).
      const res = await galleryApi.get(`/g/${slug}/download-all`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${content.title}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Não foi possível baixar agora. Tente novamente.');
    } finally {
      setDownloadingAll(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink-deep text-paper">
      {/* Cabeçalho */}
      <header className="px-[6vw] md:px-8 pt-10 md:pt-14 pb-8 max-w-6xl mx-auto">
        <p className="text-amber text-[11px] tracking-[0.22em] uppercase mb-3">
          Galeria de {content.clientName}
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <h1 className="font-serif font-light text-3xl md:text-5xl leading-tight">
              {content.title}
            </h1>
            <p className="text-paper/50 text-sm mt-2">
              {content.files.length} arquivo(s)
              {daysLeft > 0 && ` · disponível por mais ${daysLeft} dia(s)`}
            </p>
          </div>
          {hasPhotos && (
            <button
              onClick={downloadAll}
              disabled={downloadingAll}
              className="shrink-0 bg-amber text-ink-deep font-medium rounded-full px-6 py-3 hover:bg-amber-light transition-colors disabled:opacity-60"
            >
              {downloadingAll ? 'Preparando ZIP…' : '↓ Baixar todas as fotos'}
            </button>
          )}
        </div>
      </header>

      {/* Grade */}
      <div className="px-[6vw] md:px-8 pb-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-4">
          {content.files.map((file: GalleryPublicFile, i: number) => (
            <GalleryTile key={file.id} file={file} onOpen={() => onOpen(i)} />
          ))}
        </div>
      </div>

      {/* Rodapé */}
      <footer className="text-center py-8 border-t border-paper/10">
        <span className="font-serif text-lg">
          Luiza<span className="text-amber">.</span>
        </span>
        <p className="text-paper/40 text-xs mt-1">Entrega de fotos e vídeos</p>
      </footer>
    </main>
  );
}

/** Miniatura na grade. */
function GalleryTile({
  file,
  onOpen,
}: {
  file: GalleryPublicFile;
  onOpen: () => void;
}) {
  const thumb = file.thumbnailUrl ?? file.url;

  return (
    <button
      onClick={onOpen}
      className="group relative aspect-square overflow-hidden rounded-lg bg-ink w-full"
    >
      {file.type === 'VIDEO' ? (
        <>
          <video src={file.url} className="w-full h-full object-cover" muted playsInline />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-12 h-12 rounded-full bg-ink-deep/60 flex items-center justify-center">
              <span className="ml-1 border-l-[14px] border-l-paper border-y-[9px] border-y-transparent" />
            </span>
          </span>
        </>
      ) : (
        <img
          src={thumb}
          alt={file.fileName}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </button>
  );
}

/* ---------- Mensagem simples (carregando / erro) ---------- */

function GaleriaMessage({ title, text }: { title: string; text: string }) {
  return (
    <main className="min-h-screen bg-ink-deep flex items-center justify-center px-6 text-center">
      <div>
        <h1 className="font-serif font-light text-paper text-2xl md:text-3xl">{title}</h1>
        <p className="text-paper/50 text-sm mt-3">{text}</p>
      </div>
    </main>
  );
}
