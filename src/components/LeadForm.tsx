import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Copy, Lock, MessageCircle, Send, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { submitPublicLead } from '../lib/firestoreApi.ts';
import { buildPixCopiaECola, parseBrlAmount } from '../lib/pix.ts';
import {
  buildWhatsappLink,
  formatCpfCnpj,
  formatCurrencyBRL,
  formatPhoneBR,
  validateOptionalCpfCnpj,
} from '../lib/validation.ts';
import type { LeadSource } from '../shared/types.ts';

/** Chave do localStorage com o endereço de entrega lembrado neste aparelho. */
const ADDRESS_STORAGE_KEY = 'hz_delivery_address';

type SavedAddress = {
  cep: string;
  street: string;
  number: string;
  district: string;
  complement: string;
  reference: string;
};

function loadSavedAddress(): SavedAddress | null {
  try {
    const raw = localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedAddress>;
    return {
      cep: String(parsed.cep || ''),
      street: String(parsed.street || ''),
      number: String(parsed.number || ''),
      district: String(parsed.district || ''),
      complement: String(parsed.complement || ''),
      reference: String(parsed.reference || ''),
    };
  } catch {
    return null;
  }
}

/** Monta uma única linha de endereço a partir dos campos do cliente. */
function buildAddressLine(a: SavedAddress): string {
  const streetPart = [a.street.trim(), a.number.trim()].filter(Boolean).join(', ');
  const core = [streetPart, a.district.trim()].filter(Boolean).join(' - ');
  const extras = [
    a.complement.trim(),
    a.reference.trim() ? `Ref.: ${a.reference.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const cep = a.cep.trim() ? `CEP ${a.cep.trim()}` : '';
  return [core, extras, cep].filter(Boolean).join(' · ');
}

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
  const { services, settings, cart, removeFromCart, clearCart, cartTotal } = useSite();
  const formStartedAt = useRef<number>(Date.now());

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [solutionType, setSolutionType] = useState(initialSolution);
  const [approximateValue, setApproximateValue] = useState('');
  const [message, setMessage] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);
  // Valor congelado no envio: a confirmação (WhatsApp/Pix) usa ele, não o estado
  // do formulário (que pode mudar quando o carrinho é esvaziado após o pedido).
  const [submittedValue, setSubmittedValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const [protocolResult, setProtocolResult] = useState<{
    protocol: string;
    message: string;
  } | null>(null);

  // Controle de duplicidade do WhatsApp: o site já abre a mensagem sozinho, então
  // quando o cliente volta do WhatsApp perguntamos se enviou — em vez de oferecer
  // de novo o botão que reabriria a MESMA mensagem.
  const [whatsappReturned, setWhatsappReturned] = useState(false);
  const [whatsappSent, setWhatsappSent] = useState(false);

  // Entrega: endereço do cliente (lembrado neste aparelho para o próximo pedido).
  const [savedAddress] = useState<SavedAddress | null>(() => loadSavedAddress());
  const [deliveryType, setDeliveryType] = useState<'retirada' | 'entrega' | ''>(
    savedAddress ? 'entrega' : '',
  );
  const [addrCep, setAddrCep] = useState(savedAddress?.cep ?? '');
  const [addrStreet, setAddrStreet] = useState(savedAddress?.street ?? '');
  const [addrNumber, setAddrNumber] = useState(savedAddress?.number ?? '');
  const [addrDistrict, setAddrDistrict] = useState(savedAddress?.district ?? '');
  const [addrComplement, setAddrComplement] = useState(savedAddress?.complement ?? '');
  const [addrReference, setAddrReference] = useState(savedAddress?.reference ?? '');

  // Preço fixo do cardápio: vem do item escolhido e não pode ser editado pelo cliente.
  const selectedService = services.find((s) => s.title === solutionType);
  const lockedPrice = selectedService?.price?.trim() ?? '';

  // Modo carrinho: pedido com vários itens (ex.: hambúrguer + refrigerante).
  // Só entra no modo carrinho quando o cliente chegou sem item específico na URL,
  // assim o "Pedir" de um item só continua abrindo o pedido daquele item.
  const cartMode = showSimulationFields && cart.length > 0 && !initialSolution;
  const cartTotalLabel = cartMode
    ? cartTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : '';
  const effectiveValue = cartMode ? cartTotalLabel : approximateValue.trim();
  const effectiveSolution = cartMode
    ? cart.map((item) => item.title).join(' + ')
    : solutionType || 'Pedido geral';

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

  // Ao voltar para a página depois do auto-abrir do WhatsApp (aba trocada ou
  // volta do app), marcamos a ida: a confirmação passa a perguntar se o cliente
  // enviou, em vez de mandar reabrir a mesma mensagem.
  useEffect(() => {
    if (!protocolResult) return;
    let wasHidden = false;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        wasHidden = true;
        return;
      }
      if (wasHidden) setWhatsappReturned(true);
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setWhatsappReturned(true);
    };
    // Se já confirmou o envio antes (volta/recarrega da tela), mantém o estado.
    try {
      if (sessionStorage.getItem(`hz_wa_sent_${protocolResult.protocol}`) === '1') {
        setWhatsappSent(true);
        setWhatsappReturned(false);
      }
    } catch {
      // Sem sessionStorage: apenas não persiste a confirmação.
    }
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [protocolResult]);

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

    // Entrega: rua, número e bairro são obrigatórios para a mensagem do pedido.
    const wantsDelivery = showSimulationFields && deliveryType === 'entrega';
    const addressLine = wantsDelivery
      ? buildAddressLine({
          cep: addrCep,
          street: addrStreet,
          number: addrNumber,
          district: addrDistrict,
          complement: addrComplement,
          reference: addrReference,
        })
      : '';
    if (wantsDelivery && (!addrStreet.trim() || !addrNumber.trim() || !addrDistrict.trim())) {
      setError('Para entrega, informe rua, número e bairro do endereço.');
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
        solutionType: effectiveSolution,
        approximateValue: showSimulationFields ? effectiveValue : '',
        deliveryType: showSimulationFields ? deliveryType : '',
        address: addressLine,
        message: message.trim(),
        lgpdConsent: true,
      });

      setProtocolResult(res);
      setSubmittedValue(showSimulationFields ? effectiveValue : '');

      // Lembra o endereço neste aparelho para o próximo pedido (nada sai daqui).
      if (wantsDelivery) {
        try {
          localStorage.setItem(
            ADDRESS_STORAGE_KEY,
            JSON.stringify({
              cep: addrCep.trim(),
              street: addrStreet.trim(),
              number: addrNumber.trim(),
              district: addrDistrict.trim(),
              complement: addrComplement.trim(),
              reference: addrReference.trim(),
            }),
          );
        } catch {
          // Sem localStorage disponível: apenas não guarda o endereço.
        }
      }

      // Vai direto para o WhatsApp com o pedido formatado (o botão abaixo cobre
      // o caso de o navegador bloquear a abertura automática). A mensagem fica
      // guardada para o botão funcionar mesmo que as configurações cheguem depois.
      if (showSimulationFields) {
        const itemLines = cart.map(
          (item) =>
            `• ${item.quantity}x ${item.title} — R$ ${(
              (Number(parseBrlAmount(item.price)) || 0) * item.quantity
            )
              .toFixed(2)
              .replace('.', ',')}`,
        );
        const orderLines = cartMode
          ? [
              '*Pedido pelo site — Hamburgueria do Zé*',
              `Protocolo: ${res.protocol}`,
              'Pedido:',
              ...itemLines,
              `Total: ${effectiveValue}`,
              `Nome: ${fullName.trim()}`,
              `Telefone: ${phone.trim()}`,
            ]
          : [
              '*Pedido pelo site — Hamburgueria do Zé*',
              `Protocolo: ${res.protocol}`,
              `Item: ${solutionType || 'Pedido geral'}`,
              `Valor: ${effectiveValue || 'A combinar'}`,
              `Nome: ${fullName.trim()}`,
              `Telefone: ${phone.trim()}`,
            ];
        if (deliveryType === 'entrega' && addressLine) {
          orderLines.push(`Endereço da entrega: ${addressLine}`);
        } else if (deliveryType === 'retirada') {
          orderLines.push('Retirada no local');
        }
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
        // Pedido enviado: o carrinho foi para o WhatsApp e ao painel — esvaziar.
        if (cartMode) clearCart();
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
          amountDisplay: submittedValue,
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

        {effectiveWhatsappUrl && whatsappSent && (
          <div className="mt-5 rounded-md border border-[#16A34A]/30 bg-[#16A34A]/10 px-4 py-3 text-sm font-semibold text-[#15803D]">
            <span className="flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Mensagem enviada! A equipe confirma seu pedido pelo WhatsApp.
            </span>
            <button
              type="button"
              onClick={() => {
                setWhatsappSent(false);
                setWhatsappReturned(false);
                try {
                  sessionStorage.removeItem(`hz_wa_sent_${protocolResult.protocol}`);
                } catch {
                  // Sem sessionStorage: segue sem persistir.
                }
                if (effectiveWhatsappUrl) {
                  try {
                    window.open(effectiveWhatsappUrl, '_blank', 'noopener,noreferrer');
                  } catch {
                    // Bloqueio de popup: o botão grande da confirmação resolve.
                  }
                }
              }}
              className="mt-2 block w-full text-center text-[11px] font-medium text-[#15803D]/80 underline"
            >
              Não enviei — abrir a mensagem de novo
            </button>
          </div>
        )}

        {effectiveWhatsappUrl && !whatsappSent && whatsappReturned && (
          <div className="mt-5 rounded-md border border-[#F7C331]/60 bg-[#FDF8EE] p-4">
            <p className="text-sm font-semibold text-[#14110F]">
              Você já enviou a mensagem no WhatsApp?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#14110F]/70">
              Se enviou, é só seguir — o pedido já está registrado com o protocolo acima. Não abra de
              novo para não duplicar o pedido da equipe.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setWhatsappSent(true);
                  setWhatsappReturned(false);
                  try {
                    sessionStorage.setItem(`hz_wa_sent_${protocolResult.protocol}`, '1');
                  } catch {
                    // Sem sessionStorage: apenas não persiste a confirmação.
                  }
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
              >
                <Check className="h-4 w-4" />
                Sim, já enviei o pedido
              </button>
              <a
                href={effectiveWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#14110F]/20 px-5 py-2.5 text-xs font-semibold text-[#14110F] transition-colors hover:bg-[#F4F6F8]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Não enviei — abrir WhatsApp de novo
              </a>
            </div>
          </div>
        )}

        {effectiveWhatsappUrl && !whatsappSent && !whatsappReturned && (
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
              Pague <strong>{submittedValue || 'o valor confirmado pela equipe'}</strong> pela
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
            setWhatsappReturned(false);
            setWhatsappSent(false);
            setSubmittedValue('');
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
        {showSimulationFields && (
          <div className="sm:col-span-2 rounded-lg border border-[#14110F]/10 bg-[#FDF8EE] p-4">
            <p className="text-xs font-semibold text-[#14110F]">
              Como você quer receber o pedido? *
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-sm transition ${
                  deliveryType === 'retirada'
                    ? 'border-[#C1121F] bg-[#C1121F]/5 font-semibold text-[#14110F]'
                    : 'border-[#14110F]/15 bg-white text-[#14110F]/70 hover:border-[#14110F]/30'
                }`}
              >
                <input
                  type="radio"
                  name={`delivery-${source}`}
                  value="retirada"
                  checked={deliveryType === 'retirada'}
                  onChange={() => setDeliveryType('retirada')}
                  className="h-4 w-4 border-[#14110F]/30 text-[#C1121F] focus:ring-[#F7C331]"
                />
                Retirada no local
              </label>
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-sm transition ${
                  deliveryType === 'entrega'
                    ? 'border-[#C1121F] bg-[#C1121F]/5 font-semibold text-[#14110F]'
                    : 'border-[#14110F]/15 bg-white text-[#14110F]/70 hover:border-[#14110F]/30'
                }`}
              >
                <input
                  type="radio"
                  name={`delivery-${source}`}
                  value="entrega"
                  checked={deliveryType === 'entrega'}
                  onChange={() => setDeliveryType('entrega')}
                  className="h-4 w-4 border-[#14110F]/30 text-[#C1121F] focus:ring-[#F7C331]"
                />
                Entrega no endereço
              </label>
            </div>

            {deliveryType === 'entrega' && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-6">
                <div className="sm:col-span-2">
                  <label htmlFor={`addrCep-${source}`} className="block text-xs font-semibold text-[#14110F]">
                    CEP
                  </label>
                  <input
                    id={`addrCep-${source}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={addrCep}
                    onChange={(e) => setAddrCep(e.target.value)}
                    placeholder="00000-000"
                    className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor={`addrStreet-${source}`} className="block text-xs font-semibold text-[#14110F]">
                    Rua *
                  </label>
                  <input
                    id={`addrStreet-${source}`}
                    type="text"
                    autoComplete="address-line1"
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="Nome da rua"
                    className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor={`addrNumber-${source}`} className="block text-xs font-semibold text-[#14110F]">
                    Número *
                  </label>
                  <input
                    id={`addrNumber-${source}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="address-line2"
                    required
                    value={addrNumber}
                    onChange={(e) => setAddrNumber(e.target.value)}
                    placeholder="Nº"
                    className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor={`addrDistrict-${source}`} className="block text-xs font-semibold text-[#14110F]">
                    Bairro *
                  </label>
                  <input
                    id={`addrDistrict-${source}`}
                    type="text"
                    autoComplete="address-level3"
                    required
                    value={addrDistrict}
                    onChange={(e) => setAddrDistrict(e.target.value)}
                    placeholder="Bairro"
                    className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`addrComplement-${source}`} className="block text-xs font-semibold text-[#14110F]">
                    Complemento
                  </label>
                  <input
                    id={`addrComplement-${source}`}
                    type="text"
                    autoComplete="address-line2"
                    value={addrComplement}
                    onChange={(e) => setAddrComplement(e.target.value)}
                    placeholder="Apto, bloco…"
                    className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor={`addrReference-${source}`} className="block text-xs font-semibold text-[#14110F]">
                    Ponto de referência
                  </label>
                  <input
                    id={`addrReference-${source}`}
                    type="text"
                    value={addrReference}
                    onChange={(e) => setAddrReference(e.target.value)}
                    placeholder="Ex.: portão azul, perto do mercado"
                    className="mt-1.5 w-full rounded-md border border-[#14110F]/20 bg-white px-3.5 py-2.5 text-sm text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none"
                  />
                </div>
                <p className="sm:col-span-6 text-[11px] leading-relaxed text-[#14110F]/55">
                  A taxa de entrega é combinada direto no WhatsApp. Guardamos este endereço apenas
                  neste aparelho para facilitar o seu próximo pedido.
                </p>
              </div>
            )}
          </div>
        )}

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
            {cartMode ? (
              <div className="sm:col-span-2 rounded-lg border border-[#14110F]/10 bg-[#F4F6F8] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#14110F]/70">
                    Itens do pedido
                  </p>
                  <Link
                    to="/solucoes"
                    className="text-xs font-semibold text-[#C1121F] underline underline-offset-2"
                  >
                    Voltar ao cardápio
                  </Link>
                </div>
                <ul className="mt-3 space-y-2">
                  {cart.map((item) => (
                    <li
                      key={item.serviceId}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="min-w-0 text-[#14110F]">
                        <span className="font-semibold tabular-nums">{item.quantity}x</span>{' '}
                        {item.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="tabular-nums text-[#14110F]/70">{item.price}</span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.serviceId)}
                          aria-label={`Remover ${item.title} do pedido`}
                          className="rounded-full p-1 text-[#14110F]/50 hover:text-[#C1121F]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-[#14110F]/10 pt-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#14110F]/60">
                    Total
                  </span>
                  <span className="font-editorial text-xl tabular-nums text-[#C1121F]">
                    {cartTotalLabel}
                  </span>
                </div>
              </div>
            ) : (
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
            )}

            <div>
              <label htmlFor={`approxVal-${source}`} className="block text-xs font-semibold text-[#14110F]">
                {cartMode
                  ? 'Total do pedido (preços fixos do cardápio)'
                  : lockedPrice
                    ? 'Valor do pedido (preço fixo do cardápio)'
                    : 'Valor estimado do pedido'}
              </label>
              <div className="relative">
                <input
                  id={`approxVal-${source}`}
                  type="text"
                  value={cartMode ? cartTotalLabel : approximateValue}
                  readOnly={cartMode || Boolean(lockedPrice)}
                  aria-readonly={cartMode || Boolean(lockedPrice)}
                  onChange={(e) =>
                    cartMode || lockedPrice
                      ? undefined
                      : setApproximateValue(formatCurrencyBRL(e.target.value))
                  }
                  placeholder="R$ 0,00"
                  className={`mt-1.5 w-full rounded-md border border-[#14110F]/20 px-3.5 py-2.5 text-sm tabular-nums text-[#14110F] placeholder:text-[#14110F]/40 focus:border-[#C1121F] focus:outline-none ${
                    cartMode || lockedPrice
                      ? 'cursor-not-allowed bg-[#F4F6F8] font-semibold'
                      : 'bg-white'
                  }`}
                />
                {(cartMode || lockedPrice) && (
                  <Lock className="pointer-events-none absolute right-3 top-1/2 mt-0.5 h-3.5 w-3.5 -translate-y-1/2 text-[#14110F]/40" />
                )}
              </div>
              {cartMode && (
                <p className="mt-1 text-[10px] leading-snug text-[#14110F]/55">
                  Soma automática dos itens do seu pedido — não pode ser alterado.
                </p>
              )}
              {!cartMode && lockedPrice && (
                <p className="mt-1 text-[10px] leading-snug text-[#14110F]/55">
                  Valor definido pela casa para este item — não pode ser alterado.
                </p>
              )}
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
