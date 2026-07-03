import { useEffect, useState, useCallback } from 'react';
import { api } from '../../lib/api';
import PainelLayout from './PainelLayout';
import type { Message, MessageStatus, MessagesSummary } from '../../lib/types';

/**
 * Página de mensagens do painel.
 *
 * Lista as mensagens recebidas pelo formulário do site, permite filtrar
 * por status e agir sobre cada uma: marcar como lida, arquivar ou
 * excluir. Um resumo no topo mostra as contagens.
 */
type Filter = 'ALL' | MessageStatus;

const filters: { key: Filter; label: string }[] = [
  { key: 'ALL', label: 'Todas' },
  { key: 'UNREAD', label: 'Não lidas' },
  { key: 'READ', label: 'Lidas' },
  { key: 'ARCHIVED', label: 'Arquivadas' },
];

export default function MensagensPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [summary, setSummary] = useState<MessagesSummary | null>(null);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = filter === 'ALL' ? '' : `?status=${filter}`;
      const [msgRes, sumRes] = await Promise.all([
        api.get(`/messages${query}`),
        api.get('/messages/summary'),
      ]);
      setMessages(msgRes.data.data);
      setSummary(sumRes.data.data);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: MessageStatus) {
    await api.patch(`/messages/${id}`, { status });
    load();
  }

  async function remove(id: string) {
    if (!confirm('Excluir esta mensagem? Esta ação não pode ser desfeita.')) return;
    await api.delete(`/messages/${id}`);
    load();
  }

  return (
    <PainelLayout>
      {/* Cabeçalho da seção */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-ink text-3xl md:text-4xl">Mensagens</h1>
          <p className="text-ink-soft text-sm mt-1">
            {summary
              ? `${summary.unread} não lida(s) · ${summary.total} no total`
              : 'Carregando resumo…'}
          </p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full text-sm transition-colors ${
                filter === f.key
                  ? 'bg-ink text-paper'
                  : 'bg-ink/5 text-ink-soft hover:bg-ink/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <p className="text-ink-soft text-sm">Carregando mensagens…</p>
      ) : messages.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-ink/15 rounded-xl">
          <p className="text-ink-soft">Nenhuma mensagem por aqui ainda.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {messages.map((m: Message) => (
            <MessageCard
              key={m.id}
              message={m}
              onUpdate={updateStatus}
              onRemove={remove}
            />
          ))}
        </div>
      )}
    </PainelLayout>
  );
}

/** Cartão de uma mensagem, com ações. */
function MessageCard({
  message,
  onUpdate,
  onRemove,
}: {
  message: Message;
  onUpdate: (id: string, status: MessageStatus) => void | Promise<void>;
  onRemove: (id: string) => void | Promise<void>;
}) {
  const date = new Date(message.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const statusStyle: Record<MessageStatus, string> = {
    UNREAD: 'bg-amber/15 text-amber-deep',
    READ: 'bg-ink/8 text-ink-soft',
    ARCHIVED: 'bg-ink/5 text-ink-soft/70',
  };

  const statusLabel: Record<MessageStatus, string> = {
    UNREAD: 'Não lida',
    READ: 'Lida',
    ARCHIVED: 'Arquivada',
  };

  return (
    <div
      className={`bg-white rounded-xl border p-5 md:p-6 ${
        message.status === 'UNREAD' ? 'border-amber/30' : 'border-ink/8'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <p className="font-serif text-ink text-lg">{message.name}</p>
          {message.whatsapp && (
            <a
              href={`https://wa.me/${message.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber text-sm hover:underline"
            >
              {message.whatsapp}
            </a>
          )}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`text-[11px] px-2.5 py-1 rounded-full uppercase tracking-wide ${statusStyle[message.status]}`}
          >
            {statusLabel[message.status]}
          </span>
          <span className="text-ink-soft/60 text-xs">{date}</span>
        </div>
      </div>

      <p className="text-ink-soft leading-relaxed whitespace-pre-wrap">{message.content}</p>

      {/* Ações */}
      <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-ink/8">
        {message.status !== 'READ' && (
          <button
            onClick={() => onUpdate(message.id, 'READ')}
            className="text-sm text-ink-soft hover:text-ink bg-ink/5 hover:bg-ink/10 rounded-full px-4 py-1.5 transition-colors"
          >
            Marcar como lida
          </button>
        )}
        {message.status !== 'ARCHIVED' && (
          <button
            onClick={() => onUpdate(message.id, 'ARCHIVED')}
            className="text-sm text-ink-soft hover:text-ink bg-ink/5 hover:bg-ink/10 rounded-full px-4 py-1.5 transition-colors"
          >
            Arquivar
          </button>
        )}
        {message.status === 'ARCHIVED' && (
          <button
            onClick={() => onUpdate(message.id, 'UNREAD')}
            className="text-sm text-ink-soft hover:text-ink bg-ink/5 hover:bg-ink/10 rounded-full px-4 py-1.5 transition-colors"
          >
            Reabrir
          </button>
        )}
        <button
          onClick={() => onRemove(message.id)}
          className="text-sm text-[#c0564a] hover:text-white hover:bg-[#c0564a] rounded-full px-4 py-1.5 transition-colors ml-auto"
        >
          Excluir
        </button>
      </div>
    </div>
  );
}
