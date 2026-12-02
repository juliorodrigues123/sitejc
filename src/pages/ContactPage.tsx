import { Clock, Mail, MapPin, MessageCircle, Phone, Share2 } from 'lucide-react';
import { LeadForm } from '../components/LeadForm.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { buildWhatsappLink } from '../lib/validation.ts';

export function ContactPage() {
  const { settings } = useSite();

  const whatsappUrl = settings?.whatsappNumber
    ? buildWhatsappLink(settings.whatsappNumber, settings.whatsappDefaultMessage)
    : null;

  const hasConfirmedAddress = Boolean(settings?.addressConfirmed && settings?.address);

  return (
    <>
      <SeoHead
        title="Contato"
        description="Entre em contato com a JC Soluções Financeiras via formulário, e-mail comercial, telefone ou WhatsApp."
      />

      <section className="bg-[#071B33] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
            Canais Oficiais
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold text-white sm:text-5xl">
            Fale com a JC Soluções Financeiras
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Escolha o canal mais conveniente para conversar com nossa equipe sobre dúvidas, propostas ou atendimento consultivo.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Commercial Info Sidebar */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-[#071B33]/10 bg-white p-7 space-y-6">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#123B63]" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#071B33]/60">
                      E-mail comercial
                    </div>
                    <a
                      href={`mailto:${settings?.commercialEmail || 'contato@jcsolucoesfinanceiras.com.br'}`}
                      className="mt-1 block text-sm font-semibold text-[#071B33] hover:text-[#123B63] break-all"
                    >
                      {settings?.commercialEmail || 'contato@jcsolucoesfinanceiras.com.br'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#123B63]" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#071B33]/60">
                      Telefone
                    </div>
                    <p className="mt-1 text-sm font-medium tabular-nums text-[#071B33]">
                      {settings?.phone || 'Telefone editável no painel administrativo'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#123B63]" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#071B33]/60">
                      Horário de atendimento
                    </div>
                    <p className="mt-1 text-sm text-[#071B33]/85">
                      {settings?.businessHours || 'Segunda a sexta, das 09h às 18h'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#123B63]" />
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#071B33]/60">
                      Endereço comercial
                    </div>
                    <p className="mt-1 text-sm text-[#071B33]/85">
                      {settings?.address || 'Endereço editável no painel administrativo'}
                    </p>
                    {!settings?.addressConfirmed && (
                      <p className="mt-1 text-xs text-[#B88F42]">
                        Mapa exibido automaticamente após confirmação do endereço no painel.
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-[#071B33]/10 pt-5">
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#071B33] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123B63]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#D6AD60]" />
                      Iniciar conversa no WhatsApp
                    </a>
                  ) : (
                    <div className="rounded-lg border border-[#071B33]/15 bg-[#F4F6F8] p-4 text-xs text-[#071B33]/75">
                      WhatsApp ainda não configurado no painel administrativo. Utilize o formulário ao lado ou o e-mail comercial para atendimento prioritário.
                    </div>
                  )}
                </div>

                {/* Social Links */}
                <div className="border-t border-[#071B33]/10 pt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#071B33]/60">
                    <Share2 className="h-3.5 w-3.5" />
                    Redes sociais
                  </div>
                  {settings?.instagramUrl || settings?.linkedinUrl || settings?.facebookUrl ? (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {settings.instagramUrl && (
                        <a
                          href={settings.instagramUrl}
                          rel="noopener noreferrer"
                          className="rounded-md border border-[#071B33]/15 px-3 py-1.5 text-xs font-semibold text-[#071B33] hover:bg-[#F4F6F8]"
                        >
                          Instagram
                        </a>
                      )}
                      {settings.linkedinUrl && (
                        <a
                          href={settings.linkedinUrl}
                          rel="noopener noreferrer"
                          className="rounded-md border border-[#071B33]/15 px-3 py-1.5 text-xs font-semibold text-[#071B33] hover:bg-[#F4F6F8]"
                        >
                          LinkedIn
                        </a>
                      )}
                      {settings.facebookUrl && (
                        <a
                          href={settings.facebookUrl}
                          rel="noopener noreferrer"
                          className="rounded-md border border-[#071B33]/15 px-3 py-1.5 text-xs font-semibold text-[#071B33] hover:bg-[#F4F6F8]"
                        >
                          Facebook
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#071B33]/60">
                      Links de redes sociais configuráveis no painel administrativo.
                    </p>
                  )}
                </div>
              </div>

              {/* Conditional Map ONLY when commercial address is confirmed */}
              {hasConfirmedAddress && settings?.address && (
                <div className="overflow-hidden rounded-xl border border-[#071B33]/10 bg-white">
                  <iframe
                    title="Localização comercial JC Soluções Financeiras"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`}
                    className="h-64 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-[#071B33]/10 bg-white p-6 sm:p-9">
                <h2 className="font-editorial text-2xl font-semibold text-[#071B33]">
                  Formulário de atendimento
                </h2>
                <p className="mt-2 text-sm text-[#071B33]/75 mb-6">
                  Envie sua mensagem diretamente para nossa equipe comercial.
                </p>
                <LeadForm
                  source="contato"
                  submitLabel="Enviar mensagem"
                  showCompanyField={false}
                  showDocumentField={false}
                  showSimulationFields={true}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
