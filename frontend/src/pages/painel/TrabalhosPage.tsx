import { useEffect, useState, useCallback, ChangeEvent } from 'react';
import { api } from '../../lib/api';
import PainelLayout from './PainelLayout';
import ImageCropper from '../../components/ImageCropper';
import { useCoverCropper } from '../../lib/useCoverCropper';
import type { Portfolio } from '../../lib/types';

/**
 * Página de trabalhos do painel.
 *
 * A Luiza gerencia aqui os trabalhos em destaque do site: adicionar,
 * editar, reordenar (via campo de ordem), mostrar/ocultar e excluir.
 * Cada trabalho pode ter uma capa (imagem, com editor de recorte 16:10)
 * e/ou um link de vídeo (reel).
 */
export default function TrabalhosPage() {
  const [items, setItems] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Portfolio | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/portfolio');
      setItems(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleActive(item: Portfolio) {
    const form = new FormData();
    form.append('active', String(!item.active));
    await api.patch(`/portfolio/${item.id}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    load();
  }

  async function remove(item: Portfolio) {
    if (!confirm(`Excluir o trabalho "${item.title}"?`)) return;
    await api.delete(`/portfolio/${item.id}`);
    load();
  }

  return (
    <PainelLayout>
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-ink text-3xl md:text-4xl">Trabalhos</h1>
          <p className="text-ink-soft text-sm mt-1">
            {items.length} trabalho(s) · aparecem na seção de destaque do site
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="bg-amber text-ink-deep font-medium rounded-full px-6 py-2.5 hover:bg-amber-light transition-colors"
        >
          + Novo trabalho
        </button>
      </div>

      {loading ? (
        <p className="text-ink-soft text-sm">Carregando…</p>
      ) : items.length === 0 ? (
        <EmptyState onCreate={() => setEditing('new')} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: Portfolio) => (
            <TrabalhoCard
              key={item.id}
              item={item}
              onEdit={() => setEditing(item)}
              onToggle={() => toggleActive(item)}
              onRemove={() => remove(item)}
            />
          ))}
        </div>
      )}

      {editing && (
        <TrabalhoModal
          item={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </PainelLayout>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="text-center py-20 border border-dashed border-ink/15 rounded-xl">
      <p className="text-ink-soft">Nenhum trabalho cadastrado ainda.</p>
      <button onClick={onCreate} className="text-amber hover:underline text-sm mt-2">
        Adicionar o primeiro
      </button>
    </div>
  );
}

/** Cartão de um trabalho na listagem. */
function TrabalhoCard({
  item,
  onEdit,
  onToggle,
  onRemove,
}: {
  item: Portfolio;
  onEdit: () => void;
  onToggle: () => void | Promise<void>;
  onRemove: () => void | Promise<void>;
}) {
  return (
    <div className="bg-white rounded-xl border border-ink/8 overflow-hidden flex flex-col">
      {/* Capa */}
      <div className="relative aspect-[16/10] bg-ink-deep">
        {item.coverUrl ? (
          <img src={item.coverUrl} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-paper/30 text-sm">
            Sem capa
          </div>
        )}
        {!item.active && (
          <div className="absolute inset-0 bg-ink-deep/60 flex items-center justify-center">
            <span className="text-paper text-xs uppercase tracking-wide bg-ink/70 px-3 py-1 rounded-full">
              Oculto
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-amber text-[10px] tracking-[0.16em] uppercase">{item.category}</p>
        <p className="font-serif text-ink text-lg leading-tight mt-1">{item.title}</p>
        {item.videoUrl && (
          <a
            href={item.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-soft text-xs mt-1 hover:text-amber truncate"
          >
            🔗 {item.videoUrl}
          </a>
        )}

        {/* Ações */}
        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-ink/8">
          <button
            onClick={onEdit}
            className="text-sm bg-amber/15 text-amber-deep rounded-full px-4 py-1.5 hover:bg-amber/25 transition-colors"
          >
            Editar
          </button>
          <button
            onClick={onToggle}
            className="text-sm text-ink-soft hover:text-ink bg-ink/5 hover:bg-ink/10 rounded-full px-4 py-1.5 transition-colors"
          >
            {item.active ? 'Ocultar' : 'Mostrar'}
          </button>
          <button
            onClick={onRemove}
            className="text-sm text-[#c0564a] hover:text-white hover:bg-[#c0564a] rounded-full px-4 py-1.5 transition-colors ml-auto"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}

/** Modal de criação/edição de trabalho — com editor de recorte de capa (16:10). */
function TrabalhoModal({
  item,
  onClose,
  onSaved,
}: {
  item: Portfolio | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = item !== null;
  const [title, setTitle] = useState(item?.title ?? '');
  const [category, setCategory] = useState(item?.category ?? '');
  const [videoUrl, setVideoUrl] = useState(item?.videoUrl ?? '');
  const [order, setOrder] = useState(String(item?.order ?? 0));
  const cover = useCoverCropper();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!title || !category) {
      setError('Título e categoria são obrigatórios.');
      return;
    }
    setSaving(true);
    setError('');

    const form = new FormData();
    form.append('title', title);
    form.append('category', category);
    form.append('order', order);
    if (videoUrl) form.append('videoUrl', videoUrl);
    if (cover.file) form.append('cover', cover.file);

    try {
      if (isEdit) {
        await api.patch(`/portfolio/${item.id}`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/portfolio', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      onSaved();
    } catch {
      setError('Não foi possível salvar. Verifique os dados.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={isEdit ? 'Editar trabalho' : 'Novo trabalho'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="Título">
          <input
            value={title}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
            placeholder="Ex.: O sim de Marina & João"
            className="modal-input"
          />
        </Field>
        <Field label="Categoria">
          <input
            value={category}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setCategory(e.target.value)}
            placeholder="Ex.: Casamento"
            className="modal-input"
          />
        </Field>
        <Field label="Link do vídeo (reel) — opcional">
          <input
            value={videoUrl}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setVideoUrl(e.target.value)}
            placeholder="https://instagram.com/reel/..."
            className="modal-input"
          />
        </Field>
        <Field label="Ordem de exibição">
          <input
            type="number"
            value={order}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setOrder(e.target.value)}
            className="modal-input"
          />
        </Field>
        <Field label={`Capa ${isEdit ? '(deixe vazio para manter a atual)' : '(imagem)'}`}>
          <div className="flex items-center gap-3">
            {cover.preview && (
              <img
                src={cover.preview}
                alt="Prévia"
                className="w-20 h-[50px] rounded-lg object-cover border border-ink/10 shrink-0"
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={cover.onSelectFile}
              className="modal-input file:mr-3 file:rounded-full file:border-0 file:bg-amber/15 file:text-amber-deep file:px-4 file:py-1 file:text-sm"
            />
          </div>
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
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-amber text-ink-deep font-medium rounded-full py-3 hover:bg-amber-light transition-colors disabled:opacity-60"
          >
            {saving ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </div>

      {/* Editor de recorte da capa (proporção 16:10 do card de trabalho) */}
      {cover.editing && (
        <ImageCropper
          imageSrc={cover.editing.src}
          aspect={16 / 10}
          fileName={cover.editing.name}
          onCancel={cover.cancel}
          onConfirm={cover.confirm}
        />
      )}
    </ModalShell>
  );
}

/* ---------- UI auxiliar ---------- */

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 bg-ink-deep/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-paper rounded-2xl p-6 md:p-8 w-full max-w-md max-h-[90vh] overflow-y-auto"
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
