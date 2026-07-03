import { useEffect, useState, useCallback, ChangeEvent } from 'react';
import { api } from '../../lib/api';
import PainelLayout from './PainelLayout';
import type { Gallery, GalleryDetail, GalleryFile } from '../../lib/types';

/**
 * Página de galerias do painel.
 *
 * Lista as galerias criadas, permite criar novas (com upload de fotos e
 * vídeos), copiar o link de compartilhamento, renovar a validade e
 * excluir. O upload é feito arquivo a arquivo para o backend, que envia
 * ao R2 e gera as miniaturas.
 */
export default function GaleriasPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/galleries');
      setGalleries(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PainelLayout>
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-ink text-3xl md:text-4xl">Galerias</h1>
          <p className="text-ink-soft text-sm mt-1">
            {galleries.length} galeria(s) · entrega de fotos e vídeos
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="bg-amber text-ink-deep font-medium rounded-full px-6 py-2.5 hover:bg-amber-light transition-colors"
        >
          + Nova galeria
        </button>
      </div>

      {loading ? (
        <p className="text-ink-soft text-sm">Carregando galerias…</p>
      ) : galleries.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-ink/15 rounded-xl">
          <p className="text-ink-soft">Nenhuma galeria criada ainda.</p>
          <button
            onClick={() => setCreating(true)}
            className="text-amber hover:underline text-sm mt-2"
          >
            Criar a primeira
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {galleries.map((g: Gallery) => (
            <GalleryCard key={g.id} gallery={g} onChange={load} />
          ))}
        </div>
      )}

      {creating && (
        <CreateGalleryModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            load();
          }}
        />
      )}
    </PainelLayout>
  );
}

/** Cartão de uma galeria na listagem. */
function GalleryCard({ gallery, onChange }: { gallery: Gallery; onChange: () => void | Promise<void> }) {
  const [copied, setCopied] = useState(false);
  const [managing, setManaging] = useState(false);

  const link = `${window.location.origin}/g/${gallery.slug}`;
  const expires = new Date(gallery.expiresAt);
  const daysLeft = Math.ceil((expires.getTime() - Date.now()) / 86400000);

  const statusStyle: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    EXPIRED: 'bg-ink/10 text-ink-soft',
    ARCHIVED: 'bg-ink/5 text-ink-soft/70',
  };

  function copyLink() {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function renew() {
    await api.patch(`/galleries/${gallery.id}`, { renewForDays: 60 });
    onChange();
  }

  async function remove() {
    if (!confirm(`Excluir a galeria "${gallery.title}"? Os arquivos serão removidos.`)) return;
    await api.delete(`/galleries/${gallery.id}`);
    onChange();
  }

  return (
    <div className="bg-white rounded-xl border border-ink/8 p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="font-serif text-ink text-lg leading-tight">{gallery.title}</p>
          <p className="text-ink-soft text-sm">{gallery.clientName}</p>
        </div>
        <span
          className={`text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wide shrink-0 ${statusStyle[gallery.status]}`}
        >
          {gallery.status === 'ACTIVE'
            ? 'Ativa'
            : gallery.status === 'EXPIRED'
              ? 'Expirada'
              : 'Arquivada'}
        </span>
      </div>

      <div className="flex items-center gap-4 text-sm text-ink-soft mb-4">
        <span>{gallery._count?.files ?? 0} arquivo(s)</span>
        <span>·</span>
        <span>
          {daysLeft > 0 ? `expira em ${daysLeft} dia(s)` : 'expirada'}
        </span>
      </div>

      {/* Link */}
      <div className="flex items-center gap-2 mb-4">
        <input
          readOnly
          value={link}
          className="flex-1 bg-ink/5 rounded-lg px-3 py-2 text-xs text-ink-soft truncate"
        />
        <button
          onClick={copyLink}
          className="text-xs bg-ink text-paper rounded-lg px-3 py-2 hover:bg-ink/80 transition-colors shrink-0"
        >
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
      </div>

      {/* Ações */}
      <div className="flex flex-wrap gap-2 pt-3 border-t border-ink/8">
        <button
          onClick={() => setManaging(true)}
          className="text-sm bg-amber/15 text-amber-deep rounded-full px-4 py-1.5 hover:bg-amber/25 transition-colors"
        >
          Gerenciar arquivos
        </button>
        <button
          onClick={renew}
          className="text-sm text-ink-soft hover:text-ink bg-ink/5 hover:bg-ink/10 rounded-full px-4 py-1.5 transition-colors"
        >
          Renovar +60 dias
        </button>
        <button
          onClick={remove}
          className="text-sm text-[#c0564a] hover:text-white hover:bg-[#c0564a] rounded-full px-4 py-1.5 transition-colors ml-auto"
        >
          Excluir
        </button>
      </div>

      {managing && (
        <ManageFilesModal
          galleryId={gallery.id}
          title={gallery.title}
          onClose={() => setManaging(false)}
          onChange={onChange}
        />
      )}
    </div>
  );
}

/** Modal de criação de galeria. */
function CreateGalleryModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (!title || !clientName || !password) {
      setError('Preencha todos os campos.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/galleries', { title, clientName, password });
      onCreated();
    } catch {
      setError('Não foi possível criar a galeria.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title="Nova galeria" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="Título da galeria">
          <input
            value={title}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
            placeholder="Ex.: Casamento Marina & João"
            className="modal-input"
          />
        </Field>
        <Field label="Nome do cliente">
          <input
            value={clientName}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setClientName(e.target.value)}
            placeholder="Ex.: Marina"
            className="modal-input"
          />
        </Field>
        <Field label="Senha de acesso do cliente">
          <input
            value={password}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            placeholder="A senha que o cliente vai digitar"
            className="modal-input"
          />
        </Field>

        {error && <p className="text-[#c0564a] text-sm">{error}</p>}

        <div className="flex gap-3 mt-2">
          <button
            onClick={onClose}
            className="flex-1 border border-ink/15 text-ink-soft rounded-full py-3 hover:bg-ink/5 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleCreate}
            disabled={saving}
            className="flex-1 bg-amber text-ink-deep font-medium rounded-full py-3 hover:bg-amber-light transition-colors disabled:opacity-60"
          >
            {saving ? 'Criando…' : 'Criar galeria'}
          </button>
        </div>
        <p className="text-ink-soft/70 text-xs text-center">
          Depois de criar, você adiciona as fotos e vídeos.
        </p>
      </div>
    </ModalShell>
  );
}

/** Modal de gestão de arquivos (upload e remoção). */
function ManageFilesModal({
  galleryId,
  title,
  onClose,
  onChange,
}: {
  galleryId: string;
  title: string;
  onClose: () => void;
  onChange: () => void;
}) {
  const [detail, setDetail] = useState<GalleryDetail | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const loadDetail = useCallback(async () => {
    const res = await api.get(`/galleries/${galleryId}`);
    setDetail(res.data.data);
  }, [galleryId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setProgress({ done: 0, total: files.length });

    // Envia um arquivo por vez para o backend.
    for (let i = 0; i < files.length; i++) {
      const form = new FormData();
      form.append('file', files[i]);
      try {
        await api.post(`/galleries/${galleryId}/files`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } catch {
        // Continua os demais mesmo se um falhar.
      }
      setProgress({ done: i + 1, total: files.length });
    }

    setUploading(false);
    setProgress(null);
    loadDetail();
    onChange();
    e.target.value = '';
  }

  async function removeFile(fileId: string) {
    await api.delete(`/galleries/${galleryId}/files/${fileId}`);
    loadDetail();
    onChange();
  }

  return (
    <ModalShell title={`Arquivos — ${title}`} onClose={onClose} wide>
      {/* Upload */}
      <label className="block border-2 border-dashed border-amber/40 rounded-xl p-8 text-center cursor-pointer hover:bg-amber/5 transition-colors mb-6">
        <input
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={handleFiles}
          disabled={uploading}
          className="hidden"
        />
        {uploading && progress ? (
          <div>
            <p className="text-ink font-medium">
              Enviando… {progress.done}/{progress.total}
            </p>
            <div className="w-full bg-ink/10 rounded-full h-2 mt-3">
              <div
                className="bg-amber h-2 rounded-full transition-all"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <p className="text-ink font-medium">Clique para enviar fotos e vídeos</p>
            <p className="text-ink-soft text-sm mt-1">Pode selecionar vários de uma vez</p>
          </>
        )}
      </label>

      {/* Grade de arquivos */}
      {!detail ? (
        <p className="text-ink-soft text-sm">Carregando…</p>
      ) : detail.files.length === 0 ? (
        <p className="text-ink-soft text-sm text-center py-8">
          Nenhum arquivo ainda. Envie os primeiros acima.
        </p>
      ) : (
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {detail.files.map((f: GalleryFile) => (
            <div key={f.id} className="relative group aspect-square bg-ink/5 rounded-lg overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center text-ink-soft/40 text-xs px-2 text-center">
                {f.type === 'VIDEO' ? '🎥' : '📷'} {f.fileName.slice(0, 18)}
              </div>
              <button
                onClick={() => removeFile(f.id)}
                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-ink-deep/70 text-paper opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-[#c0564a]"
                aria-label="Remover arquivo"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
}

/* ---------- Componentes auxiliares de UI ---------- */

function ModalShell({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 bg-ink-deep/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className={`bg-paper rounded-2xl p-6 md:p-8 w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[90vh] overflow-y-auto`}
        onClick={(ev: React.MouseEvent) => ev.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif text-ink text-xl">{title}</h3>
          <button
            onClick={onClose}
            className="text-ink-soft hover:text-ink w-8 h-8 flex items-center justify-center rounded-full hover:bg-ink/5"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[12px] tracking-[0.12em] uppercase text-ink-soft mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}
