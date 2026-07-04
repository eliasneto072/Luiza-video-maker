import { useEffect, useState, useCallback, ChangeEvent } from 'react';
import { api } from '../../lib/api';
import PainelLayout from './PainelLayout';
import type { Testimonial } from '../../lib/types';

/**
 * Página de depoimentos do painel.
 *
 * A Luiza gerencia os depoimentos exibidos no site: adicionar, editar,
 * reordenar, mostrar/ocultar e excluir.
 */
export default function DepoimentosPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Testimonial | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/testimonials');
      setItems(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleActive(item: Testimonial) {
    await api.patch(`/testimonials/${item.id}`, { active: !item.active });
    load();
  }

  async function remove(item: Testimonial) {
    if (!confirm(`Excluir o depoimento de "${item.author}"?`)) return;
    await api.delete(`/testimonials/${item.id}`);
    load();
  }

  return (
    <PainelLayout>
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-ink text-3xl md:text-4xl">Depoimentos</h1>
          <p className="text-ink-soft text-sm mt-1">
            {items.length} depoimento(s) · aparecem na seção de feedbacks do site
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="bg-amber text-ink-deep font-medium rounded-full px-6 py-2.5 hover:bg-amber-light transition-colors"
        >
          + Novo depoimento
        </button>
      </div>

      {loading ? (
        <p className="text-ink-soft text-sm">Carregando…</p>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-ink/15 rounded-xl">
          <p className="text-ink-soft">Nenhum depoimento cadastrado ainda.</p>
          <button
            onClick={() => setEditing('new')}
            className="text-amber hover:underline text-sm mt-2"
          >
            Adicionar o primeiro
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((item: Testimonial) => (
            <DepoimentoCard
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
        <DepoimentoModal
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

/** Cartão de um depoimento. */
function DepoimentoCard({
  item,
  onEdit,
  onToggle,
  onRemove,
}: {
  item: Testimonial;
  onEdit: () => void;
  onToggle: () => void | Promise<void>;
  onRemove: () => void | Promise<void>;
}) {
  return (
    <div className={`bg-white rounded-xl border p-5 flex flex-col ${item.active ? 'border-ink/8' : 'border-ink/8 opacity-60'}`}>
      <span className="font-serif text-amber text-4xl leading-none mb-2">&ldquo;</span>
      <p className="text-ink-soft leading-relaxed flex-1">{item.content}</p>
      <div className="mt-4 pt-3 border-t border-ink/8">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-serif text-ink">{item.author}</p>
            {item.role && (
              <p className="text-amber text-xs tracking-wide uppercase mt-0.5">{item.role}</p>
            )}
          </div>
          {!item.active && (
            <span className="text-ink-soft text-[10px] uppercase tracking-wide bg-ink/8 px-2.5 py-1 rounded-full">
              Oculto
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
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

/** Modal de criação/edição de depoimento. */
function DepoimentoModal({
  item,
  onClose,
  onSaved,
}: {
  item: Testimonial | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = item !== null;
  const [author, setAuthor] = useState(item?.author ?? '');
  const [role, setRole] = useState(item?.role ?? '');
  const [content, setContent] = useState(item?.content ?? '');
  const [order, setOrder] = useState(String(item?.order ?? 0));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!author || !content) {
      setError('Autor e depoimento são obrigatórios.');
      return;
    }
    setSaving(true);
    setError('');

    const payload = { author, role, content, order: Number(order) };

    try {
      if (isEdit) {
        await api.patch(`/testimonials/${item.id}`, payload);
      } else {
        await api.post('/testimonials', payload);
      }
      onSaved();
    } catch {
      setError('Não foi possível salvar. Verifique os dados.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalShell title={isEdit ? 'Editar depoimento' : 'Novo depoimento'} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <Field label="Autor">
          <input
            value={author}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setAuthor(e.target.value)}
            placeholder="Ex.: Marina & João"
            className="modal-input"
          />
        </Field>
        <Field label="Papel / relação — opcional">
          <input
            value={role}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setRole(e.target.value)}
            placeholder="Ex.: Casamento, Petshop parceiro"
            className="modal-input"
          />
        </Field>
        <Field label="Depoimento">
          <textarea
            rows={4}
            value={content}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setContent(e.target.value)}
            placeholder="O que o cliente disse…"
            className="modal-input resize-none"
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
