import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Briefcase,
  Car,
  Check,
  Compass,
  Home,
  Layers,
  PiggyBank,
  Repeat,
  Shield,
  Sparkles,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { SERVICE_CATEGORIES, type ServiceCategory } from '../shared/types.ts';

function categoryIcon(category: ServiceCategory) {
  switch (category) {
    case 'Empréstimos e crédito':
      return Banknote;
    case 'Financiamentos':
      return Home;
    case 'Consórcios':
      return Layers;
    case 'Refinanciamento de veículos':
      return Car;
    case 'Refinanciamento imobiliário':
      return Home;
    case 'Crédito com garantia':
      return Shield;
    case 'Portabilidade de crédito':
      return Repeat;
    case 'Planejamento financeiro':
      return PiggyBank;
    case 'Soluções para empresas':
      return Briefcase;
    default:
      return Compass;
  }
}

export function SolutionsPage() {
  const { services } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ServiceCategory>('Todas');

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todas') return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  return (
    <>
      <SeoHead
        title="Nossas Soluções"
        description="Explore as categorias de soluções financeiras da JC: empréstimos, financiamentos, consórcios, refinanciamentos, crédito com garantia, portabilidade e planejamento."
      />

      <section className="bg-[#071B33] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
            Catálogo de Serviços
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold text-white sm:text-5xl">
            Nossas Soluções Financeiras
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Estrutura preparada para apoiar pessoas físicas e empresas. A disponibilidade e as condições de cada modalidade são confirmadas pela equipe JC após análise individualizada.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/para-voce"
              className="rounded-md border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap"
            >
              Ver soluções para Você (PF)
            </Link>
            <Link
              to="/para-empresas"
              className="rounded-md border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap"
            >
              Ver soluções para Empresas (PJ)
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-2 pb-8 border-b border-[#071B33]/10">
            <button
              type="button"
              onClick={() => setSelectedCategory('Todas')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === 'Todas'
                  ? 'bg-[#071B33] text-white'
                  : 'bg-white text-[#071B33]/80 border border-[#071B33]/15 hover:border-[#071B33]/40'
              }`}
            >
              Todas as categorias
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#071B33] text-white'
                    : 'bg-white text-[#071B33]/80 border border-[#071B33]/15 hover:border-[#071B33]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Service Cards */}
          {filtered.length === 0 ? (
            <div className="mt-10 rounded-xl border border-[#071B33]/10 bg-white p-10 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[#123B63]" />
              <p className="mt-3 text-sm text-[#071B33]/75">
                Nenhum serviço ativo encontrado nesta categoria no momento.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {filtered.map((service, index) => {
                const Icon = categoryIcon(service.category);
                return (
                  <Reveal
                    key={service.id}
                    as="article"
                    delay={(index % 2) * 0.07}
                    className="flex flex-col justify-between rounded-xl border border-[#071B33]/10 bg-white p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-semibold text-[#123B63]">
                          {service.category}
                        </span>
                        <Icon className="h-5 w-5 text-[#D6AD60]" strokeWidth={1.75} />
                      </div>

                      <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#071B33]">
                        {service.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#071B33]/80">
                        {service.description}
                      </p>

                      {service.features.length > 0 && (
                        <div className="mt-5">
                          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#071B33]/60">
                            Principais características
                          </h3>
                          <ul className="mt-2.5 space-y-2">
                            {service.features.map((feat) => (
                              <li key={feat} className="flex items-start gap-2 text-sm text-[#071B33]/80">
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#123B63]" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-5 border-t border-[#071B33]/10 pt-4">
                        <p className="text-xs text-[#071B33]/65">
                          <strong className="font-semibold text-[#071B33]">Perfil indicado:</strong>{' '}
                          {service.targetProfile}
                        </p>
                        <p className="mt-1.5 text-xs text-[#071B33]/55">{service.availabilityNote}</p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <Link
                        to={`/simule?solucao=${encodeURIComponent(service.title)}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#071B33] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#123B63]"
                      >
                        Tenho interesse
                        <ArrowRight className="h-4 w-4 text-[#D6AD60]" />
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
