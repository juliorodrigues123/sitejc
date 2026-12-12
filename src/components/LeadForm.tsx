import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Copy, Lock, MessageCircle, Send } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { submitPublicLead } from '../lib/firestoreApi.ts';
import { buildPixCopiaECola } from '../lib/pix.ts';
import {
  buildWhatsappLink,
  formatCpfCnpj,
  formatCurrencyBRL,
  formatPhoneBR,
  validateOptionalCpfCnpj,
} from '../lib/validation.ts';
import type { LeadSource } from '../shared/types.ts';

interface LeadFormProps {
  source: LeadSource;
  initialSolution?: string;
  submitLabel?: string;
  showCompanyField?: boolean;
  showDocumentField?: boolean;
  showSimulationFields?: boolean;
}

export function LeadForm({
  source,
  initialSolution = '',
  submitLabel = 'Enviar meu pedido',
  showCompanyField = false,
  showDocumentField = true,
  showSimulationFields = true,
}: LeadFormProps) {
  const { services, settings } = useSite();
  const formStartedAt = useRef<number>(Date.now());

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [solutionType, setSolutionType] = useState(initialSolution);
  const [approximateValue, setApproximateValue] = useState('');
  const [bestContactTime, setBestContactTime] = useState('Manhã (09h às 12h)');
  const [message, setMessage] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const [protocolResult, setProtocolResult] = useState<{
    protocol: string;
    message: string;
  } | null>(null);

  // Preço fixo do cardápio: vem do item escolhido e não pode ser editado pelo cliente.
  const selectedService = services.find((s) => s.title === solutionType);
  const lockedPrice = selectedService?.price?.trim() ?? '';

  useEffect(() => {
    if (initialSolution) {
      setSolutionType(initialSolution);
    }
  }, [initialSolution]);

  useEffect(() => {
    const service = services.find((s) => s.title === solutionType);
    if (service?.price?.trim()) {
      setApproximateValue(service.price.trim());
    } else if (solutionType === '' || solutionType === 'Pedido combinado / outro item') {
      setApproximateValue('');
    }
  }, [solutionType, services]);

  const copyToClipboard = async (value: string, id: string) => {
    let copied = false;

    // Em contexto seguro (HTTPS/localhost) usamos a API moderna.
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    // Fallback para http://IP-local (celular na rede): textarea + execCommand,
    // que continua funcionando quando há gesto do usuário (o clique).
    if (!copied) {
      try {
        const helper = document.createElement('textarea');
        helper.value = value;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.top = '0';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        helper.setSelectionRange(0, value.length);
        copied = document.execCommand('copy');
        document.body.removeChild(helper);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedId(id);
      setCopyFailedId(null);
      window.setTimeout(() => setCopiedId(null), 2000);
    } else {
      setCopyFailedId(id);
      window.setTimeout(() => setCopyFailedId(null), 4000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (websiteUrl.trim().length > 0) {
      setProtocolResult({
        protocol: `HZ-${new Date().getFullYear()}-REF`,
        message: 'Pedido recebido com sucesso.',
      });
      return;
    }

    if (Date.now() - formStartedAt.current < 1200) {
      setError('Envio detectado como automático. Revise os campos e tente novamente.');
      return;
    }

    if (fullName.trim().length < 3) {
      setError('Informe seu nome completo.');
      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }

    let normalizedDoc = '';
    if (showDocumentField && cpfCnpj.trim()) {
      const docErr = validateOptionalCpfCnpj(cpfCnpj);
      if (docErr) {
        setError(docErr);
        return;
      }
      normalizedDoc = cpfCnpj.trim();
    }

    if (!lgpdConsent) {
      setError('Para prosseguir, confirme que concorda com o tratamento dos dados conforme a LGPD.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPublicLead({
        source,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        cpfCnpj: normalizedDoc,
        companyName: showCompanyField ? companyName.trim() : '',
        solutionType: solutionType || 'Pedido geral',
        approximateValue: showSimulationFields ? approximateValue.trim() : '',
        bestContactTime: showSimulationFields ? bestContactTime : '',
        message: message.trim(),
        lgpdConsent: true,
      });

      setProtocolResult(res);

      // Vai direto para o WhatsApp com o pedido formatado (o botão abaixo cobre
      // o caso de o navegador bloquear a abertura automática). A mensagem fica
      // guardada para o botão funcionar mesmo que as configurações cheguem depois.
      if (showSimulationFields) {
        const orderLines = [
          '*Pedido pelo site — Hamburgueria do Zé*',
          `Protocolo: ${res.protocol}`,
          `Item: ${solutionType || 'Pedido geral'}`,
          `Valor: ${approximateValue.trim() || 'A combinar'}`,
          `Nome: ${fullName.trim()}`,
          `Telefone: ${phone.trim()}`,
          `Melhor horário para contato: ${bestContactTime}`,
        ];
        if (message.trim()) orderLines.push(`Observações: ${message.trim()}`);
        const text = orderLines.join('\n');
        setOrderMessage(text);
        if (settings?.whatsappNumber) {
          const url = buildWhatsappLink(settings.whatsappNumber, text);
          if (url) {
            setWhatsappUrl(url);
            try {
              window.open(url, '_blank', 'noopener,noreferrer');
            } catch {
              // Popup bloqueado — o botão "Abrir WhatsApp" na confirmação resolve.
            }
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? 'Não foi possível enviar seu pedido no momento. Tente novamente em instantes.'
          : 'Erro ao enviar pedido.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (protocolResult) {
    // Botão do WhatsApp recalculado a cada render: se as configurações do site
    // chegarem depois do envio (conexao lenta), o botão aparece sozinho.
    const effectiveWhatsappUrl =
      whatsappUrl ??
      (orderMessage && settings?.whatsappNumber
        ? buildWhatsappLink(settings.whatsappNumber, orderMessage)
        : null);
    const pixPayload = settings?.pixKey
      ? buildPixCopiaECola({
          key: settings.pixKey,
          receiverName: settings.pixReceiverName || settings.companyName || 'Hamburgueria do Zé',
          city: settings.pixCity,
          amountDisplay: approximateValue,
          txid: protocolResult.protocol,
        })
      : null;
    const comprovanteUrl =
      settings?.whatsappNumber && pixPayload
        ? buildWhatsappLink(
            settings.whatsappNumber,
            `Olá! Paguei o pedido ${protocolResult.protocol} pelo Pix. Vou enviar o comprovante agora.`,
          )
        : null;

    return (
      <div className="rounded-xl border border-[#C1121F]/20 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#C1121F]" />
        <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#14110F]">
          Pedido recebido com sucesso
        </h3>
        <p className="mt-2 text-sm text-[#14110F]/80">{protocolResult.message}</p>
        <div className="mt-5 inline-block rounded-md border border-[#14110F]/15 bg-[#F4F6F8] px-4 py-2.5">
          <span className="text-xs text-[#14110F]/60">Protocolo de registro: </span>
          <span className="font-mono text-sm font-semibold text-[#14110F] tabular-nums">
            {protocolResult.protocol}
          </span>
        </div>

        {effectiveWhatsappUrl && (
          <a
            href={effectiveWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
          >
            <MessageCircle className="h-4 w-4" />
            Abrir WhatsApp e enviar o pedido
          </a>
        )}

        {pixPayload && (
          <div className="mt-6 rounded-lg border border-[#14110F]/10 bg-[#F4F6F8] p-4 text-left">
            <h4 className="text-sm font-semibold text-[#14110F]">Pagamento por Pix</h4>
            <p className="mt-1 text-xs leading-relaxed text-[#14110F]/70">
              Pague <strong>{approximateValue.trim() || 'o valor confirmado pela equipe'}</strong> pela
              chave abaixo. Depois é só enviar o comprovante pelo WhatsApp.
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-[#14110F]/10 bg-white px-3 py-2">
              <span className="truncate select-all font-mono text-xs text-[#14110F]">{settings?.pixKey}</span>
              <button
                type="button"
                onClick={() => void copyToClipboard(settings?.pixKey || '', 'pix-key')}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#14110F]/15 px-2 py-1 text-[11px] font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
              >
                {copiedId === 'pix-key' ? (
                  <Check className="h-3 w-3 text-green-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedId === 'pix-key' ? 'Copiada' : copyFailedId === 'pix-key' ? 'Copiar de novo' : 'Copiar'}
              </button>
            </div>

            <div className="mt-2 rounded-md border border-[#14110F]/10 bg-white px-3 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#14110F]/55">
                Pix copia e cola
              </span>
              <p className="mt-1 break-all select-all font-mono text-[10px] leading-snug text-[#14110F]/80">
                {pixPayload}
              </p>
              <button
                type="button"
                onClick={() => void copyToClipboard(pixPayload, 'pix-payload')}
                className="mt-2 inline-flex items-center gap-1 rounded-md border border-[#14110F]/15 px-2 py-1 text-[11px] font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
              >
                {copiedId === 'pix-payload' ? (
                  <Check className="h-3 w-3 text-green-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedId === 'pix-payload'
                  ? 'Copiado'
                  : copyFailedId === 'pix-payload'
                    ? 'Copiar de novo'
                    : 'Copiar código'}
              </button>
            </div>

            {comprovanteUrl && (
              <a
                href={comprovanteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#14110F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C1121F]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#F7C331]" />
                Já paguei — enviar comprovante no WhatsApp
              </a>
            )}

            {copyFailedId && (
              <p className="mt-2 text-[10px] font-semibold leading-snug text-[#C1121F]">
                Não foi possível copiar automaticamente — segure sobre o texto (a chave ou o código) para
                selecionar e copiar.
              </p>
            )}
          </div>
        )}

        <p className="mt-4 text-xs leading-relaxed text-[#14110F]/65">
          Confirmamos o pedido, o valor total e o tempo de preparo pelo canal informado. Nenhum pagamento é feito antes da confirmação da equipe.
        </p>
        <button
          type="button"
          onClick={() => {
            setProtocolResult(null);
            setWhatsappUrl(null);
            setOrderMessage(null);
            setCopiedId(null);
            setFullName('');
            setPhone('');
            setEmail('');
            setCpfCnpj('');
            setCompanyName('');
            setApproximateValue('');
            setMessage('');
            setLgpdConsent(false);
            formStartedAt.current = Date.now();
          }}
          className="mt-6 rounded-md border border-[#14110F]/20 px-4 py-2 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
        >
          Enviar novo pedido
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-trap-${source}`}>Não preencher</label>
        <input
          id={`website-trap-${source}`}
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`fullName-${source}`} className="block text-xs font-semibold text-[#14110F]">
            Nome completo *
          </label>
          <input
            id={`fullName-${source}`}
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Seu nome completo"
            className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
          />
        </div>

        {showCompanyField && (
          <div className="sm:col-span-2">
            <label htmlFor={`companyName-${source}`} className="block text-xs font-semibold text-[#14110F]">
              Nome da empresa / Razão social
            </label>
            <input
              id={`companyName-${source}`}
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Empresa Ltda."
              className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor={`phone-${source}`} className="block text-xs font-semibold text-[#14110F]">
            Telefone / WhatsApp *
          </label>
          <input
            id={`phone-${source}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
            placeholder="(00) 00000-0000"
            className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={`email-${source}`} className="block text-xs font-semibold text-[#14110F]">
            E-mail *
          </label>
          <input
            id={`email-${source}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@dominio.com.br"
            className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
          />
        </div>

        {showDocumentField && (
          <div>
            <label htmlFor={`cpfCnpj-${source}`} className="block text-xs font-semibold text-[#14110F]">
              CPF ou CNPJ (opcional — ambiente seguro)
            </label>
            <input
              id={`cpfCnpj-${source}`}
              type="text"
              value={cpfCnpj}
              onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
              placeholder="Somente se desejar agilizar a análise"
              className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
            />
          </div>
        )}

        {showSimulationFields && (
          <>
            <div>
              <label htmlFor={`solutionType-${source}`} className="block text-xs font-semibold text-[#14110F]">
                O que você quer pedir
              </label>
              <select
                id={`solutionType-${source}`}
                value={solutionType}
                onChange={(e) => setSolutionType(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] focus:border-[#C1121F] focus:outline-none"
              >
                <option value="">Selecione um item do cardápio</option>
                {services.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="Pedido combinado / outro item">Pedido combinado / outro item</option>
              </select>
            </div>

            <div>
              <label htmlFor={`approxVal-${source}`} className="block text-xs font-semibold text-[#14110F]">
                {lockedPrice ? 'Valor do pedido (preço fixo do cardápio)' : 'Valor estimado do pedido'}
              </label>
              <div className="relative">
                <input
                  id={`approxVal-${source}`}
                  type="text"
                  value={approximateValue}
                  readOnly={Boolean(lockedPrice)}
                  aria-readonly={Boolean(lockedPrice)}
                  onChange={(e) =>
                    lockedPrice ? undefined : setApproximateValue(formatCurrencyBRL(e.target.value))
                  }
                  placeholder="R$ 0,00"
                  className={`mt-1.5 w-full rounded-md border border-[#14110F]/20 px-3.5 py-2.5 text-sm tabular-nums text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none ${
                    lockedPrice
                      ? 'cursor-not-allowed bg-[#F4F6F8] font-semibold'
                      : 'bg-white'
                  }`}
                />
                {lockedPrice && (
                  <Lock className="pointer-events-none absolute right-3 top-1/2 mt-0.5 h-3.5 w-3.5 -translate-y-1/2 text-[#14110F]/40" />
                )}
              </div>
              {lockedPrice && (
                <p className="mt-1 text-[10px] leading-snug text-[#14110F]/55">
                  Valor definido pela casa para este item — não pode ser alterado.
                </p>
              )}
            </div>

            <div className={showDocumentField ? '' : 'sm:col-span-2'}>
              <label htmlFor={`bestTime-${source}`} className="block text-xs font-semibold text-[#14110F]">
                Melhor horário para contato
              </label>
              <select
                id={`bestTime-${source}`}
                value={bestContactTime}
                onChange={(e) => setBestContactTime(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] focus:border-[#C1121F] focus:outline-none"
              >
                <option value="Manhã (09h às 12h)">Manhã (09h às 12h)</option>
                <option value="Tarde (12h às 18h)">Tarde (12h às 18h)</option>
                <option value="Qualquer horário comercial">Qualquer horário comercial</option>
                <option value="Preferência por e-mail">Preferência por e-mail</option>
              </select>
            </div>
          </>
        )}

        <div className="sm:col-span-2">
          <label htmlFor={`message-${source}`} className="block text-xs font-semibold text-[#14110F]">
            Informações adicionais
          </label>
          <textarea
            id={`message-${source}`}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Descreva o que você quer pedir, quantidade, endereço de entrega ou dúvidas para nossa equipe."
            className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
          />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-[#14110F]/10 bg-[#F4F6F8] p-4 text-xs leading-relaxed text-[#14110F]/80 cursor-pointer">
        <input
          type="checkbox"
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#14110F]/30 text-[#14110F] focus:ring-[#F7C331]"
        />
        <span>
          Concordo com o tratamento dos meus dados exclusivamente para retorno de atendimento pela Hamburgueria do Zé, nos termos da{' '}
          <Link to="/privacidade" className="font-semibold text-[#C1121F] underline">
            Política de Privacidade (LGPD)
          </Link>
          .
        </span>
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#14110F]/60">
          <Lock className="h-3.5 w-3.5 text-[#C1121F]" />
          Envio protegido com validação e registro seguro
        </span>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#14110F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C1121F] disabled:opacity-60 whitespace-nowrap"
        >
          <Send className="h-4 w-4 text-[#F7C331]" />
          {submitting ? 'Enviando pedido...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
