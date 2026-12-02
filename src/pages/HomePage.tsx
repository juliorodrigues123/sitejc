import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  FileCheck2,
  Handshake,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';

export function HomePage() {
  const { institutional, services, testimonials, settings } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredServices = services.slice(0, 4);
  const faqItems = institutional?.faqItems || [];

  return (
    <>
      <SeoHead
        title="JC Soluções Financeiras — Consultoria e Soluções sob Medida"
        description="Na JC Soluções Financeiras, conectamos você às melhores possibilidades para organizar sua vida financeira, realizar projetos e conquistar seus objetivos."
        schemaJson={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqItems.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#071B33] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <Reveal className="flex flex-col justify-center lg:col-span-6" y={24}>
              <p className="text-xs font-medium tracking-widest uppercase text-[#D6AD60] mb-4">
                JC Soluções Financeiras · Atendimento Consultivo
              </p>
              <h1 className="font-editorial text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl">
                {institutional?.homeHeroTitle || 'Suas conquistas começam com as soluções certas.'}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                {institutional?.homeHeroSubtitle ||
                  'Na JC Soluções Financeiras, conectamos você às melhores possibilidades para organizar sua vida financeira, realizar projetos e conquistar seus objetivos.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/solucoes"
                  className="inline-flex items-center gap-2 rounded-md bg-[#D6AD60] px-6 py-3 text-sm font-semibold text-[#071B33] transition-colors hover:bg-[#e1be79] whitespace-nowrap"
                >
                  Conheça nossas soluções
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/simule"
                  className="inline-flex items-center justify-center rounded-md border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                >
                  Fale com um especialista
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-xl border border-white/15 bg-[#123B63]/40 shadow-2xl">
                <EditorialImage
                  src="/src/assets/images/hero_financial_planning_1796166564580.jpg"
                  alt="Ambiente de consultoria financeira planejada da JC Soluções Financeiras"
                  aspectClassName="aspect-[16/9] lg:aspect-auto lg:h-full"
                  fallbackLabel="Planejamento e Realização de Objetivos"
                />
              </div>
            </div>
          </div>

          {/* Pathway Strip below hero */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 md:grid-cols-2">
            <Link
              to="/para-voce"
              className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#123B63]/40 p-6 transition-colors hover:border-[#D6AD60]/60"
            >
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-[#D6AD60]">
                  Pessoa Física
                </span>
                <h2 className="mt-1 font-editorial text-xl font-semibold text-white">
                  Soluções para Você
                </h2>
                <p className="mt-1 text-sm text-white/75">
                  Projetos pessoais, organização financeira, aquisição de bens e alternativas de crédito.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#D6AD60] transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              to="/para-empresas"
              className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#123B63]/40 p-6 transition-colors hover:border-[#D6AD60]/60"
            >
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-[#D6AD60]">
                  Pessoa Jurídica
                </span>
                <h2 className="mt-1 font-editorial text-xl font-semibold text-white">
                  Soluções para Empresas
                </h2>
                <p className="mt-1 text-sm text-white/75">
                  Capital de giro, crédito empresarial, expansão de negócios e fluxo de caixa.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#D6AD60] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Brief Company Presentation */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#123B63]">
                {institutional?.homeAboutKicker || 'Consultoria e Direcionamento Financeiro'}
              </p>
              <h2 className="mt-3 font-editorial text-3xl font-semibold leading-tight text-[#071B33] sm:text-4xl">
                {institutional?.homeAboutTitle ||
                  'Clareza técnica e atendimento humano em cada decisão financeira.'}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#071B33]/80">
                {institutional?.homeAboutDescription}
              </p>
              <p className="mt-4 text-sm text-[#071B33]/65">
                {institutional?.homeCommitmentNote}
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/quem-somos"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#123B63] hover:text-[#071B33] underline-offset-4 hover:underline"
                >
                  Conheça nossa história e valores
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-[#071B33]/10 shadow-sm">
                <EditorialImage
                  src="/src/assets/images/about_institutional_office_1796166564549.jpg"
                  alt="Consultoria financeira humanizada na JC Soluções Financeiras"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Atendimento Consultivo"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Solutions Preview */}
      <section className="bg-[#F4F6F8] py-20 border-y border-[#071B33]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#123B63]">
                Portfólio Consultivo
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#071B33] sm:text-4xl">
                Principais soluções financeiras
              </h2>
            </div>
            <Link
              to="/solucoes"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#071B33] hover:text-[#123B63] whitespace-nowrap"
            >
              Ver todas as categorias
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {featuredServices.map((service, index) => (
              <Reveal
                key={service.id}
                as="article"
                delay={(index % 4) * 0.07}
                className="flex flex-col justify-between rounded-xl border border-[#071B33]/10 bg-white p-7 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-[#071B33]/55">
                    <span>{service.category}</span>
                    <span className="font-mono tabular-nums">0{index + 1}</span>
                  </div>
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-[#071B33]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#071B33]/75">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#071B33]/10 pt-4">
                  <span className="text-xs text-[#071B33]/60">Sujeito à análise e confirmação</span>
                  <Link
                    to={`/simule?solucao=${encodeURIComponent(service.title)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123B63] hover:text-[#071B33] whitespace-nowrap"
                  >
                    Tenho interesse
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Differentials */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#123B63]">
              Diferenciais da JC
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#071B33] sm:text-4xl">
              Seriedade, clareza e compromisso em cada etapa.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Transparência Real',
                text: 'Apresentação honesta de condições, prazos e custos sem promessas irreais de aprovação automática.',
              },
              {
                icon: UserCheck,
                title: 'Atendimento Humanizado',
                text: 'Escuta individual para entender seu momento financeiro antes de recomendar qualquer caminho.',
              },
              {
                icon: Building2,
                title: 'Pessoa Física e Jurídica',
                text: 'Estrutura preparada para apoiar objetivos familiares, profissionais liberais e empresas em crescimento.',
              },
              {
                icon: FileCheck2,
                title: 'Segurança e LGPD',
                text: 'Tratamento criterioso de informações pessoais e documentos em ambiente protegido.',
              },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  as="article"
                  delay={index * 0.07}
                  className="border-t border-[#071B33]/15 pt-6"
                >
                  <Icon className="h-6 w-6 text-[#123B63]" strokeWidth={1.75} />
                  <h3 className="mt-4 font-editorial text-xl font-semibold text-[#071B33]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#071B33]/75">{item.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* How Our Service Works */}
      <section className="bg-[#071B33] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
              Metodologia de Atendimento
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-white sm:text-4xl">
              Como funciona nosso atendimento
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Solicitação e Escuta',
                desc: 'Você preenche sua solicitação informando objetivo, perfil e melhor horário de contato.',
              },
              {
                step: '02',
                title: 'Análise Preliminar',
                desc: 'Nossa equipe avalia a demanda para confirmar a disponibilidade e alternativas aderentes.',
              },
              {
                step: '03',
                title: 'Apresentação Clara',
                desc: 'Conversamos diretamente com você explicando caminhos viáveis, documentação e prazos.',
              },
              {
                step: '04',
                title: 'Acompanhamento',
                desc: 'Seguimos ao seu lado durante todo o processo com suporte próximo e transparente.',
              },
            ].map((step, index) => (
              <Reveal
                key={step.step}
                delay={index * 0.07}
                className="rounded-xl border border-white/10 bg-[#123B63]/35 p-6"
              >
                <span className="font-mono text-sm font-medium text-[#D6AD60] tabular-nums">
                  {step.step}
                </span>
                <h3 className="mt-3 font-editorial text-xl font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{step.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (real/authorized or clearly identified provisional editable space) */}
      {testimonials.length > 0 && (
        <section className="bg-[#F4F6F8] py-20 border-b border-[#071B33]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#123B63]">
                Experiências e Confiança
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#071B33] sm:text-4xl">
                Depoimentos de clientes
              </h2>
              <p className="mt-2 text-sm text-[#071B33]/70">
                Publicamos exclusivamente relatos reais e autorizados. Espaços marcados como provisórios podem ser editados no painel administrativo.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {testimonials.map((t) => (
                <Reveal
                  key={t.id}
                  as="article"
                  delay={0.06}
                  className="flex flex-col justify-between rounded-xl border border-[#071B33]/10 bg-white p-7"
                >
                  <div>
                    {t.isProvisional && (
                      <p className="mb-3 text-xs font-medium text-[#B88F42]">
                        Espaço provisório editável no painel · Aguardando depoimento autorizado
                      </p>
                    )}
                    <p className="font-editorial text-lg italic leading-relaxed text-[#071B33]/90">
                      “{t.quote}”
                    </p>
                  </div>
                  <div className="mt-6 border-t border-[#071B33]/10 pt-4 text-sm">
                    <div className="font-semibold text-[#071B33]">{t.authorName}</div>
                    <div className="text-xs text-[#071B33]/65">
                      {t.authorRole}
                      {t.companyOrContext ? ` · ${t.companyOrContext}` : ''}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Accordion */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#123B63]">
              Dúvidas Frequentes
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#071B33] sm:text-4xl">
              Perguntas frequentes
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#071B33]/10 border-y border-[#071B33]/10">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-editorial text-lg font-medium text-[#071B33]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#123B63] transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-relaxed text-[#071B33]/75">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Callout */}
      <section className="bg-[#F4F6F8] py-16 border-t border-[#071B33]/10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#071B33] px-6 py-12 text-center text-white sm:px-12">
            <Handshake className="mx-auto h-8 w-8 text-[#D6AD60]" strokeWidth={1.5} />
            <h2 className="mt-4 font-editorial text-3xl font-semibold text-white sm:text-4xl">
              Pronto para dar o próximo passo com segurança?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              Envie sua solicitação de atendimento ou fale com nossa equipe comercial por e-mail para avaliarmos juntos suas possibilidades.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/simule"
                className="rounded-md bg-[#D6AD60] px-6 py-3 text-sm font-semibold text-[#071B33] transition-colors hover:bg-[#e1be79] whitespace-nowrap"
              >
                Solicite um atendimento
              </Link>
              <Link
                to="/contato"
                className="rounded-md border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                Fale com nossa equipe
              </Link>
            </div>
            {settings?.provisionalBannerNote && (
              <p className="mx-auto mt-6 max-w-xl text-xs text-white/55">
                {settings.provisionalBannerNote}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
