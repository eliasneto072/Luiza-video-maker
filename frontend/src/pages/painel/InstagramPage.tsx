import { useEffect, useState, useCallback, ChangeEvent } from 'react';
import { api } from '../../lib/api';
import PainelLayout from './PainelLayout';
import ImageCropper from '../../components/ImageCropper';
import { useCoverCropper } from '../../lib/useCoverCropper';
import type { InstagramPost } from '../../lib/types';

/**
 * Página de posts do Instagram no painel.
 *
 * A Luiza seleciona quais posts aparecem no site: cola o link do post,
 * envia a imagem de capa (com editor de recorte 1:1) e, opcionalmente,
 * uma legenda e a contagem de curtidas. O site exibe esses posts na grade
 * da seção "Instagram", levando ao post real ao clicar.
 */
export default function InstagramPage() {
  const [items, setItems] = useState<InstagramPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<InstagramPost | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/instagram');
      setItems(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleActive(item: InstagramPost) {
    const form = new FormData();
    form.append('active', String(!item.active));
    await api.patch(`/instagram/${item.id}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    load();
  }

  async function remove(item: InstagramPost) {
    if (!confirm('Remover este post da seleção do site?')) return;
    await api.delete(`/instagram/${item.id}`);
    load();
  }

  return (
    <PainelLayout>
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-ink text-3xl md:text-4xl">Instagram</h1>
          <p className="text-ink-soft text-sm mt-1">
            {items.length} post(s) · aparecem na grade "Acompanhe no Instagram"
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="bg-amber text-ink-deep font-medium rounded-full px-6 py-2.5 hover:bg-amber-light transition-colors"
        >
          + Novo post
        </button>
      </div>

      {/* Explicação amigável */}
      <div className="bg-amber/8 border border-amber/20 rounded-xl p-4 mb-8 text-sm text-ink-soft leading-relaxed">
        <strong className="text-amber-deep">Como adicionar:</strong> abra o post no
        Instagram, toque em "..." e escolha "Copiar link". Cole o link aqui e envie um print
        (ou a imagem) do post como capa. Pronto — ele aparece no seu site.
      </div>

      {loading ? (
        <p className="text-ink-soft text-sm">Carregando…</p>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-ink/15 rounded-xl">
          <p className="text-ink-soft">Nenhum post selecionado ainda.</p>
          <button
            onClick={() => setEditing('new')}
            className="text-amber hover:underline text-sm mt-2"
          >
            Adicionar o primeiro
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item: InstagramPost) => (
            <PostCard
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
        <PostModal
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

/** Cartão de um post na listagem do painel. */
function PostCard({
  item,
  onEdit,
  onToggle,
  onRemove,
}: {
  item: InstagramPost;
  onEdit: () => void;
  onToggle: () => void | Promise<void>;
  onRemove: () => void | Promise<void>;
}) {
  return (
    <div className="bg-white rounded-xl border border-ink/8 overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-ink-deep">
        {item.coverUrl ? (
          <img src={item.coverUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-paper/30 text-xs">
            Sem capa
          </div>
        )}
        {!item.active && (
          <div className="absolute inset-0 bg-ink-deep/60 flex items-center justify-center">
            <span className="text-paper text-[10px] uppercase tracking-wide bg-ink/70 px-2.5 py-1 rounded-full">
              Oculto
            </span>
          </div>
        )}
      </div>

      <div className="p-3 flex-1 flex flex-col">
        {item.caption && (
          <p className="text-ink-soft text-xs leading-snug line-clamp-2">{item.caption}</p>
        )}
        <a
          href={item.postUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-amber text-[11px] mt-1 hover:underline truncate"
        >
          ver post ↗
        </a>

        <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-ink/8">
          <button
            onClick={onEdit}
            className="text-xs bg-amber/15 text-amber-deep rounded-full px-3 py-1 hover:bg-amber/25 transition-colors"
          >
            Editar
          </button>
          <button
            onClick={onToggle}
            className="text-xs text-ink-soft hover:text-ink bg-ink/5 hover:bg-ink/10 rounded-full px-3 py-1 transition-colors"
          >
            {item.active ? 'Ocultar' : 'Mostrar'}
          </button>
          <button
            onClick={onRemove}
            className="text-xs text-[#c0564a] hover:text-white hover:bg-[#c0564a] rounded-full px-3 py-1 transition-colors ml-auto"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}

/** Modal de criação/edição de post — com editor de recorte de capa (1:1). */
function PostModal({
  item,
  onClose,
  onSaved,
}: {
  item: InstagramPost | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = item !== null;
  const [postUrl, setPostUrl] = useState(item?.postUrl ?? '');
  const [caption, setCaption] = useState(item?.caption ?? '');
  const [likes, setLikes] = useState(item?.likes ?? '');
  const [order, setOrder] = useState(String(item?.order ?? 0));
  const cover = useCoverCropper();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!postUrl) {
      setError('O link do post é obrigatório.');
      return;
    }
    if (!isEdit && !cover.file) {
      setError('Envie a imagem de capa do post.');
      return;
    }
    setSaving(true);
    setError('');

    const form = new FormData();
    form.append('postUrl', postUrl);
    form.append('order', order);
    if (caption) form.append('caption', caption);
    if (likes) form.append('likes', likes);
    if (cover.file) form.append('cover', cover.file);

    try {
      if (isEdit) {
        await api.patch(`/instagram/${item.id}`, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/instagram', form, {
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
    <ModalShell title={isEdit ? 'Editar post' : 'Novo post'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="Link do post no Instagram">
          <input
            value={postUrl}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPostUrl(e.target.value)}
            placeholder="https://instagram.com/p/..."
            className="modal-input"
          />
        </Field>
        <Field label="Legenda curta — opcional">
          <input
            value={caption}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setCaption(e.target.value)}
            placeholder="Ex.: Casamento Marina & João 🤍"
            className="modal-input"
          />
        </Field>
        <Field label="Curtidas (texto) — opcional">
          <input
            value={likes}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setLikes(e.target.value)}
            placeholder="Ex.: 1.2k"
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
        <Field label={`Capa do post ${isEdit ? '(deixe vazio para manter)' : '(obrigatória)'}`}>
          <div className="flex items-center gap-3">
            {cover.preview && (
              <img
                src={cover.preview}
                alt="Prévia"
                className="w-16 h-16 rounded-lg object-cover border border-ink/10 shrink-0"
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

      {/* Editor de recorte da capa (proporção quadrada 1:1) */}
      {cover.editing && (
        <ImageCropper
          imageSrc={cover.editing.src}
          aspect={1}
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
