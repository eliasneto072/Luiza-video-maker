import { useState, FormEvent, ChangeEvent } from 'react';
import { api } from '../lib/api';
import { contact, whatsappLink } from '../lib/content';

/**
 * Seção "Contato" — Conta sua história.
 *
 * O formulário envia a mensagem para a API (POST /api/messages), que a
 * Luiza lê depois no painel. Mostra estados claros de envio, sucesso e
 * erro. Ao lado, os canais diretos (WhatsApp e Instagram).
 */
type Status = 'idle' | 'sending' | 'success' | 'error';

export default function Contact() {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    try {
      await api.post('/messages', {
        name,
        whatsapp: whatsapp || undefined,
        content: message,
      });
      setStatus('success');
      setName('');
      setWhatsapp('');
      setMessage('');
    } catch (err: unknown) {
      setStatus('error');
      // Mensagem amigável; detalhes de validação viriam da API.
      setErrorMsg('Não foi possível enviar agora. Tente novamente ou chame no WhatsApp.');
    }
  }

  return (
    <section id="contato" className="bg-ink-deep text-paper py-[72px] md:py-32">
      <div className="max-w-[1200px] mx-auto px-[7vw] md:px-[5vw]">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-6 h-px bg-amber" />
          <span className="text-amber text-[11px] tracking-[0.18em] uppercase font-medium">
            Vamos filmar juntos
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-12 md:gap-20">
          {/* Coluna esquerda: título e chamada */}
          <div>
            <h2 className="font-serif font-light text-[clamp(44px,7.5vw,104px)] leading-[0.92] tracking-[-0.02em]">
              Conta sua <em className="italic text-amber-light">história</em>.
            </h2>
            <p className="text-paper/70 text-lg leading-relaxed mt-6 max-w-[42ch]">
              Me chama pra conversar sobre o seu projeto. Respondo rápido e a gente alinha cada
              detalhe pra eternizar o seu momento.
            </p>
          </div>

          {/* Coluna direita: formulário */}
          <div>
            {status === 'success' ? (
              <div className="border border-amber/40 rounded-xl p-8 text-center">
                <p className="font-serif text-2xl text-amber-light mb-2">Mensagem enviada!</p>
                <p className="text-paper/70 text-sm">
                  Em breve entro em contato. Se preferir, me chame direto no WhatsApp.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[12px] tracking-[0.14em] uppercase text-paper/55 mb-2.5">
                      Seu nome
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                      placeholder="Como posso te chamar?"
                      className="w-full bg-paper/5 border border-paper/15 rounded-lg px-4 py-4 text-paper text-base placeholder:text-paper/30 focus:outline-none focus:border-amber transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] tracking-[0.14em] uppercase text-paper/55 mb-2.5">
                      WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => setWhatsapp(e.target.value)}
                      placeholder="(00) 0 0000-0000"
                      className="w-full bg-paper/5 border border-paper/15 rounded-lg px-4 py-4 text-paper text-base placeholder:text-paper/30 focus:outline-none focus:border-amber transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] tracking-[0.14em] uppercase text-paper/55 mb-2.5">
                    Deixe sua mensagem
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)}
                    placeholder="Conta um pouco sobre o que você precisa — tipo de projeto, data, local..."
                    className="w-full bg-paper/5 border border-paper/15 rounded-lg px-4 py-4 text-paper text-base placeholder:text-paper/30 focus:outline-none focus:border-amber transition-colors resize-none"
                  />
                </div>

                {status === 'error' && (
                  <p className="text-[#e0857a] text-sm">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="w-full md:w-auto md:self-start inline-flex items-center justify-center gap-3 bg-amber text-ink-deep font-medium rounded-full px-9 py-4 hover:bg-amber-light transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {status === 'sending' ? 'Enviando...' : 'Entre em contato →'}
                </button>
                <p className="text-[13px] text-paper/45">
                  Ao enviar, você será direcionada para falar comigo.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Canais diretos */}
        <div className="grid md:grid-cols-3 gap-4 mt-16">
          <SocialButton
            href={whatsappLink}
            label="WhatsApp"
            value={contact.whatsappDisplay}
            icon="whatsapp"
          />
          <SocialButton
            href={`https://instagram.com/${contact.instagramMain}`}
            label="Instagram"
            value={`@${contact.instagramMain}`}
            icon="instagram"
          />
          <SocialButton
            href={`https://instagram.com/${contact.instagramSecondary}`}
            label="Instagram"
            value={`@${contact.instagramSecondary}`}
            icon="instagram"
          />
        </div>

        {/* Rodapé de dados */}
        <div className="grid md:grid-cols-3 gap-6 mt-14 pt-10 border-t border-paper/15">
          <InfoItem label="Localização" value={contact.location} />
          <InfoItem label="Atendimento" value={contact.schedule} />
          <InfoItem label="Cidade" value="João Pessoa — Paraíba" />
        </div>
      </div>
    </section>
  );
}

/** Botão de canal social com ícone. */
function SocialButton({
  href,
  label,
  value,
  icon,
}: {
  href: string;
  label: string;
  value: string;
  icon: 'whatsapp' | 'instagram';
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3.5 bg-paper/[0.04] border border-paper/15 rounded-2xl px-5 py-4 hover:bg-paper/[0.09] hover:border-amber transition-all group"
    >
      <span className="shrink-0">
        {icon === 'whatsapp' ? <WhatsappIcon /> : <InstagramIcon />}
      </span>
      <span>
        <span className="block text-[11px] tracking-[0.12em] uppercase text-paper/50">{label}</span>
        <span className="block text-[15px] font-medium text-paper">{value}</span>
      </span>
    </a>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] tracking-[0.18em] uppercase text-paper/55 mb-3">{label}</p>
      <p className="font-serif text-paper text-xl">{value}</p>
    </div>
  );
}

function WhatsappIcon() {
  return (
    <span className="w-9 h-9 rounded-lg bg-[#25D366] flex items-center justify-center">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
        <path d="M17.5 14.4c-.3-.15-1.7-.85-2-.95-.25-.1-.45-.15-.65.15-.2.3-.75.95-.9 1.1-.15.2-.35.2-.65.05-1.75-.85-2.9-1.55-4.05-3.5-.3-.55.3-.5.9-1.65.1-.2.05-.35-.05-.5-.1-.15-.65-1.55-.9-2.15-.2-.55-.45-.5-.65-.5h-.55c-.2 0-.5.05-.75.35-.25.3-1 .95-1 2.35s1.05 2.75 1.2 2.9c.15.2 2.05 3.1 4.95 4.35 2.1.9 2.9.95 3.95.8.65-.1 1.7-.7 1.95-1.35.25-.65.25-1.25.15-1.35-.05-.1-.25-.15-.55-.3M12 2a10 10 0 00-8.6 15.05L2 22l5.05-1.35A10 10 0 1012 2" />
      </svg>
    </span>
  );
}

function InstagramIcon() {
  return (
    <span
      className="w-9 h-9 rounded-lg flex items-center justify-center"
      style={{
        background:
          'linear-gradient(45deg,#f09433,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888)',
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
      </svg>
    </span>
  );
}
