import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Flame,
  Handshake,
  MapPin,
  MessageCircle,
  PackageCheck,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { AddToCartButton } from '../components/AddToCartButton.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { menuImageFor } from '../lib/menuImages.ts';

export function HomePage() {
  const { institutional, services, testimonials, settings } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featuredServices = services.filter((s) => s.isActive).slice(0, 4);
  const faqItems = institutional?.faqItems || [];

  return (
    <>
      <SeoHead
        title="Hamburgueria do Zé — Hambúrguer Artesanal na Brasa"
        description="Hambúrguer artesanal de 180g na brasa, pão brioche fresco e o melhor preço da região. Peça pelo WhatsApp ou retire no balcão."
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
      <section className="relative overflow-hidden bg-[#14110F] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <Reveal className="flex flex-col justify-center lg:col-span-7" y={24}>
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-[#C1121F] mb-4">
                Hamburgueria do Zé · Feito na hora
              </p>
              <h1 className="font-editorial text-5xl leading-[0.95] uppercase tracking-wide text-white sm:text-6xl lg:text-7xl">
                {institutional?.homeHeroTitle || 'Hambúrguer artesanal de verdade, feito na hora.'}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                {institutional?.homeHeroSubtitle ||
                  'Na Hamburgueria do Zé, carne 180g na brasa, pão brioche fresco e o melhor preço da região. Peça pelo WhatsApp ou venha nos conhecer.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/solucoes"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F7C331] px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-[#14110F] transition-colors hover:bg-white whitespace-nowrap"
                >
                  Ver o cardápio
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/simule"
                  className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                >
                  Peça pelo WhatsApp
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden rounded-2xl border border-white/10 bg-[#C1121F]/30 shadow-2xl">
                <EditorialImage
                  src="/src/assets/images/hero-burger.jpg"
                  alt="Hambúrguer artesanal na brasa da Hamburgueria do Zé"
                  aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full"
                  fallbackLabel="Carne 180g na brasa"
                />
              </div>
            </div>
          </div>

          {/* Info strip */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-7 sm:grid-cols-3">
            {[
              { icon: Clock, label: 'Terça a domingo', value: '18h às 23h30' },
              { icon: MapPin, label: 'Retirada e entrega', value: 'Confirme a taxa pelo WhatsApp' },
              { icon: MessageCircle, label: 'Pedidos', value: 'WhatsApp ou formulário do site' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#F7C331]" strokeWidth={1.75} />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#F7C331]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm text-white/80">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Burgers */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
                Os mais pedidos
              </p>
              <h2 className="mt-2 font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
                Direto da chapa
              </h2>
            </div>
            <Link
              to="/solucoes"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#14110F] hover:text-[#C1121F] whitespace-nowrap"
            >
              Ver o cardápio completo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredServices.map((service, index) => (
              <Reveal
                key={service.id}
                as="article"
                delay={(index % 4) * 0.07}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#14110F]/10 bg-white transition-shadow hover:shadow-xl"
              >
                <div className="overflow-hidden bg-[#14110F]">
                  <EditorialImage
                    src={menuImageFor(service.id)}
                    alt={service.title}
                    aspectClassName="aspect-[4/3]"
                    fallbackLabel={service.title}
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C1121F]">
                    {service.category}
                  </span>
                  <h3 className="mt-1.5 font-editorial text-2xl uppercase leading-tight text-[#14110F]">
                    {service.title}
                  </h3>

                  {service.features.length > 0 && (
                    <ul className="mt-3 space-y-1 text-sm text-[#14110F]/70">
                      {service.features.slice(0, 5).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C1121F]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#14110F]/10 pt-4">
                    <span className="font-editorial text-2xl tabular-nums text-[#C1121F]">
                      {service.price || 'Consulte'}
                    </span>
                    <div className="flex items-center gap-2">
                      <AddToCartButton
                        serviceId={service.id}
                        title={service.title}
                        price={service.price}
                      />
                      <Link
                        to={`/simule?solucao=${encodeURIComponent(service.title)}`}
                        className="rounded-full bg-[#14110F] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#C1121F] whitespace-nowrap"
                      >
                        Pedir
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Brief Company Presentation */}
      <section className="bg-[#F6F2EA] py-20 border-y border-[#14110F]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
                {institutional?.homeAboutKicker || 'Chapa quente desde 2020'}
              </p>
              <h2 className="mt-3 font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
                {institutional?.homeAboutTitle ||
                  'Receita da casa, carne fresca e atendimento sem enrolação.'}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#14110F]/80">
                {institutional?.homeAboutDescription}
              </p>
              <p className="mt-4 text-sm text-[#14110F]/65">
                {institutional?.homeCommitmentNote}
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/quem-somos"
                  className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#C1121F] hover:text-[#14110F] underline-offset-4 hover:underline"
                >
                  Conheça nossa história
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#14110F]/10 shadow-sm">
                <EditorialImage
                  src=""
                  alt="Equipe da Hamburgueria do Zé no balcão"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Atendimento rápido e direto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Differentials */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
              Por que a Hamburgueria do Zé
            </p>
            <h2 className="mt-2 font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
              Carne boa, chapa quente e preço honesto.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Flame,
                title: 'Carne fresca todo dia',
                text: 'Selecionamos carne moída na hora, sem conservantes e sem aditivos.',
              },
              {
                icon: PackageCheck,
                title: 'Feito na hora',
                text: 'Nada de lanche pronto esperando: seu pedido entra na chapa quando você pede.',
              },
              {
                icon: Receipt,
                title: 'Preço honesto',
                text: 'X-Tudo por R$ 32,90 e combos a partir de R$ 74,90. Sem taxa escondida.',
              },
              {
                icon: ShieldCheck,
                title: 'Seus dados protegidos',
                text: 'Suas informações de contato são tratadas com cuidado, conforme a LGPD.',
              },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  as="article"
                  delay={index * 0.07}
                  className="border-t-2 border-[#C1121F] pt-6"
                >
                  <Icon className="h-6 w-6 text-[#C1121F]" strokeWidth={1.75} />
                  <h3 className="mt-4 font-editorial text-xl uppercase text-[#14110F]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#14110F]/75">{item.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* How ordering works */}
      <section className="bg-[#14110F] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F7C331]">
              Do pedido à mesa
            </p>
            <h2 className="mt-2 font-editorial text-4xl uppercase leading-none text-white sm:text-5xl">
              Como funciona seu pedido
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Escolha o lanche',
                desc: 'Veja o cardápio com preços e ingredientes e escolha o seu hambúrguer.',
              },
              {
                step: '02',
                title: 'Faça o pedido',
                desc: 'Chame no WhatsApp ou envie pelo formulário do site, com nome e endereço.',
              },
              {
                step: '03',
                title: 'Confirmamos tudo',
                desc: 'Confirmamos o pedido, o valor total e o tempo de preparo na hora.',
              },
              {
                step: '04',
                title: 'Retirada ou entrega',
                desc: 'Retire no balcão ou receba em casa — o lanche sai direto da chapa.',
              },
            ].map((step, index) => (
              <Reveal
                key={step.step}
                delay={index * 0.07}
                className="rounded-2xl border border-white/10 bg-[#C1121F]/30 p-6"
              >
                <span className="font-editorial text-3xl leading-none text-[#F7C331] tabular-nums">
                  {step.step}
                </span>
                <h3 className="mt-3 font-editorial text-xl uppercase text-white">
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
        <section className="bg-[#F6F2EA] py-20 border-b border-[#14110F]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
                Quem já provou
              </p>
              <h2 className="mt-2 font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
                Depoimentos de clientes
              </h2>
              <p className="mt-2 text-sm text-[#14110F]/70">
                Publicamos exclusivamente relatos reais e autorizados. Espaços marcados como provisórios podem ser editados no painel administrativo.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {testimonials.map((t) => (
                <Reveal
                  key={t.id}
                  as="article"
                  delay={0.06}
                  className="flex flex-col justify-between rounded-2xl border border-[#14110F]/10 bg-white p-7"
                >
                  <div>
                    {t.isProvisional && (
                      <p className="mb-3 text-xs font-medium text-[#E0A800]">
                        Espaço provisório editável no painel · Aguardando depoimento autorizado
                      </p>
                    )}
                    <p className="font-editorial text-lg leading-relaxed text-[#14110F]/90">
                      “{t.quote}”
                    </p>
                  </div>
                  <div className="mt-6 border-t border-[#14110F]/10 pt-4 text-sm">
                    <div className="font-semibold text-[#14110F]">{t.authorName}</div>
                    <div className="text-xs text-[#14110F]/65">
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
              Dúvidas frequentes
            </p>
            <h2 className="mt-2 font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
              Perguntas frequentes
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#14110F]/10 border-y border-[#14110F]/10">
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
                    <span className="font-editorial text-lg uppercase text-[#14110F]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#C1121F] transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm leading-relaxed text-[#14110F]/75">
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
      <section className="bg-[#F6F2EA] py-16 border-t border-[#14110F]/10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#C1121F] px-6 py-12 text-center text-white sm:px-12">
            <Handshake className="mx-auto h-8 w-8 text-[#F7C331]" strokeWidth={1.5} />
            <h2 className="mt-4 font-editorial text-4xl uppercase leading-none text-white sm:text-5xl">
              Bateu a fome? É só pedir.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              Chame no WhatsApp, monte o seu lanche e retire no balcão ou receba em casa. Confirmamos pedido e valor na hora.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/simule"
                className="rounded-full bg-[#F7C331] px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-[#14110F] transition-colors hover:bg-white whitespace-nowrap"
              >
                Faça seu pedido
              </Link>
              <Link
                to="/contato"
                className="rounded-full border border-white/40 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                Fale com a gente
              </Link>
            </div>
            {settings?.provisionalBannerNote && (
              <p className="mx-auto mt-6 max-w-xl text-xs text-white/70">
                {settings.provisionalBannerNote}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
