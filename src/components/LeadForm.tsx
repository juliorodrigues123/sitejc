import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Send } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { submitPublicLead } from '../lib/firestoreApi.ts';
import {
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
  submitLabel = 'Enviar minha solicitação',
  showCompanyField = false,
  showDocumentField = true,
  showSimulationFields = true,
}: LeadFormProps) {
  const { services } = useSite();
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
  const [protocolResult, setProtocolResult] = useState<{
    protocol: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (initialSolution) {
      setSolutionType(initialSolution);
    }
  }, [initialSolution]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (websiteUrl.trim().length > 0) {
      setProtocolResult({
        protocol: `JC-${new Date().getFullYear()}-REF`,
        message: 'Solicitação recebida com sucesso.',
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
        solutionType: solutionType || 'Atendimento consultivo geral',
        approximateValue: showSimulationFields ? approximateValue.trim() : '',
        bestContactTime: showSimulationFields ? bestContactTime : '',
        message: message.trim(),
        lgpdConsent: true,
      });

      setProtocolResult(res);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? 'Não foi possível enviar sua solicitação no momento. Tente novamente em instantes.'
          : 'Erro ao enviar solicitação.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (protocolResult) {
    return (
      <div className="rounded-xl border border-[#123B63]/20 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#123B63]" />
        <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#071B33]">
          Solicitação recebida com sucesso
        </h3>
        <p className="mt-2 text-sm text-[#071B33]/80">{protocolResult.message}</p>
        <div className="mt-5 inline-block rounded-md border border-[#071B33]/15 bg-[#F4F6F8] px-4 py-2.5">
          <span className="text-xs text-[#071B33]/60">Protocolo de registro: </span>
          <span className="font-mono text-sm font-semibold text-[#071B33] tabular-nums">
            {protocolResult.protocol}
          </span>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[#071B33]/65">
          Nossa equipe analisará sua demanda e retornará pelo canal preferencial informado. Esta solicitação não representa aprovação prévia nem oferta garantida.
        </p>
        <button
          type="button"
          onClick={() => {
            setProtocolResult(null);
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
          className="mt-6 rounded-md border border-[#071B33]/20 px-4 py-2 text-xs font-semibold text-[#071B33] hover:bg-[#F4F6F8]"
        >
          Enviar nova solicitação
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
          <label htmlFor={`fullName-${source}`} className="block text-xs font-semibold text-[#071B33]">
            Nome completo *
          </label>
          <input
            id={`fullName-${source}`}
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Seu nome completo"
            className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
          />
        </div>

        {showCompanyField && (
          <div className="sm:col-span-2">
            <label htmlFor={`companyName-${source}`} className="block text-xs font-semibold text-[#071B33]">
              Nome da empresa / Razão social
            </label>
            <input
              id={`companyName-${source}`}
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Empresa Ltda."
              className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor={`phone-${source}`} className="block text-xs font-semibold text-[#071B33]">
            Telefone / WhatsApp *
          </label>
          <input
            id={`phone-${source}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
            placeholder="(00) 00000-0000"
            className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={`email-${source}`} className="block text-xs font-semibold text-[#071B33]">
            E-mail *
          </label>
          <input
            id={`email-${source}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@dominio.com.br"
            className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
          />
        </div>

        {showDocumentField && (
          <div>
            <label htmlFor={`cpfCnpj-${source}`} className="block text-xs font-semibold text-[#071B33]">
              CPF ou CNPJ (opcional — ambiente seguro)
            </label>
            <input
              id={`cpfCnpj-${source}`}
              type="text"
              value={cpfCnpj}
              onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
              placeholder="Somente se desejar agilizar a análise"
              className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
            />
          </div>
        )}

        {showSimulationFields && (
          <>
            <div>
              <label htmlFor={`solutionType-${source}`} className="block text-xs font-semibold text-[#071B33]">
                Tipo de solução desejada
              </label>
              <select
                id={`solutionType-${source}`}
                value={solutionType}
                onChange={(e) => setSolutionType(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm text-[#071B33] focus:border-[#123B63] focus:outline-none"
              >
                <option value="">Selecione uma solução</option>
                {services.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="Outras soluções financeiras">Outras soluções financeiras</option>
              </select>
            </div>

            <div>
              <label htmlFor={`approxVal-${source}`} className="block text-xs font-semibold text-[#071B33]">
                Valor aproximado de interesse
              </label>
              <input
                id={`approxVal-${source}`}
                type="text"
                value={approximateValue}
                onChange={(e) => setApproximateValue(formatCurrencyBRL(e.target.value))}
                placeholder="R$ 0,00"
                className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
              />
            </div>

            <div className={showDocumentField ? '' : 'sm:col-span-2'}>
              <label htmlFor={`bestTime-${source}`} className="block text-xs font-semibold text-[#071B33]">
                Melhor horário para contato
              </label>
              <select
                id={`bestTime-${source}`}
                value={bestContactTime}
                onChange={(e) => setBestContactTime(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm text-[#071B33] focus:border-[#123B63] focus:outline-none"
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
          <label htmlFor={`message-${source}`} className="block text-xs font-semibold text-[#071B33]">
            Informações adicionais
          </label>
          <textarea
            id={`message-${source}`}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Descreva brevemente seu objetivo, prazo desejado ou dúvidas para nossa equipe."
            className="mt-1.5 w-full rounded-md border border-[#071B33]/20 bg-white px-3.5 py-2.5 text-sm text-[#071B33] placeholder:text-[#071B33]/40 focus:border-[#123B63] focus:outline-none"
          />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-[#071B33]/10 bg-[#F4F6F8] p-4 text-xs leading-relaxed text-[#071B33]/80 cursor-pointer">
        <input
          type="checkbox"
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#071B33]/30 text-[#071B33] focus:ring-[#D6AD60]"
        />
        <span>
          Concordo com o tratamento dos meus dados exclusivamente para retorno de atendimento pela JC Soluções Financeiras, nos termos da{' '}
          <Link to="/privacidade" className="font-semibold text-[#123B63] underline">
            Política de Privacidade (LGPD)
          </Link>
          .
        </span>
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#071B33]/60">
          <Lock className="h-3.5 w-3.5 text-[#123B63]" />
          Envio protegido com validação e registro seguro
        </span>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#071B33] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#123B63] disabled:opacity-60 whitespace-nowrap"
        >
          <Send className="h-4 w-4 text-[#D6AD60]" />
          {submitting ? 'Enviando solicitação...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
