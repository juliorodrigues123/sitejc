import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Beef, CupSoda, IceCream, Sandwich, Utensils } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { AddToCartButton } from '../components/AddToCartButton.tsx';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { menuImageFor } from '../lib/menuImages.ts';
import { SERVICE_CATEGORIES, type ServiceCategory } from '../shared/types.ts';

function categoryIcon(category: ServiceCategory) {
  switch (category) {
    case 'Hambúrgueres':
      return Beef;
    case 'Combos':
      return Sandwich;
    case 'Porções':
      return Utensils;
    case 'Bebidas':
      return CupSoda;
    case 'Sobremesas':
      return IceCream;
    default:
      return Utensils;
  }
}

export function SolutionsPage() {
  const { services } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ServiceCategory>('Todas');

  const filtered = useMemo(() => {
    const active = services.filter((s) => s.isActive);
    if (selectedCategory === 'Todas') return active;
    return active.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  return (
    <>
      <SeoHead
        title="Cardápio"
        description="Veja o cardápio da Hamburgueria do Zé: hambúrgueres artesanais, combos, porções, bebidas e sobremesas com preços e ingredientes."
      />

      <section className="bg-[#14110F] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C1121F]">
            Cardápio da Casa
          </p>
          <h1 className="mt-3 font-editorial text-5xl uppercase leading-none text-white sm:text-6xl">
            Nossos Hambúrgueres e Mais
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Carne 180g na brasa, pão brioche fresco e molho da casa. Todos os itens saem montados na hora — preços e disponibilidade podem variar, confirme pelo WhatsApp.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/para-voce"
              className="rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-white/10 whitespace-nowrap"
            >
              Ver hambúrgueres
            </Link>
            <Link
              to="/para-empresas"
              className="rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-white/10 whitespace-nowrap"
            >
              Ver combos e porções
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#F6F2EA] py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-2 pb-8 border-b-2 border-[#14110F]/15">
            <button
              type="button"
              onClick={() => setSelectedCategory('Todas')}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors whitespace-nowrap ${
                selectedCategory === 'Todas'
                  ? 'bg-[#C1121F] text-white'
                  : 'bg-white text-[#14110F]/80 border border-[#14110F]/15 hover:border-[#14110F]/40'
              }`}
            >
              Tudo
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#C1121F] text-white'
                    : 'bg-white text-[#14110F]/80 border border-[#14110F]/15 hover:border-[#14110F]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Items */}
          {filtered.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#14110F]/10 bg-white p-10 text-center">
              <Utensils className="mx-auto h-7 w-7 text-[#C1121F]" />
              <p className="mt-3 text-sm text-[#14110F]/75">
                Nenhum item ativo encontrado nesta categoria no momento.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {filtered.map((service, index) => {
                const Icon = categoryIcon(service.category);
                return (
                  <Reveal
                    key={service.id}
                    as="article"
                    delay={(index % 4) * 0.05}
                    className="rounded-2xl border border-[#14110F]/10 bg-white p-6 transition-shadow hover:shadow-md sm:p-7"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 flex-1 gap-4">
                        <div className="w-24 shrink-0 overflow-hidden rounded-xl border border-[#14110F]/10 sm:w-32 lg:w-40">
                          <EditorialImage
                            src={menuImageFor(service.id)}
                            alt={service.title}
                            aspectClassName="aspect-square"
                            fallbackLabel=""
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 shrink-0 text-[#C1121F]" strokeWidth={2} />
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C1121F]">
                            {service.category}
                          </span>
                        </div>

                        <h2 className="mt-2 font-editorial text-3xl uppercase leading-none text-[#14110F]">
                          {service.title}
                        </h2>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#14110F]/80">
                          {service.description}
                        </p>

                        {service.features.length > 0 && (
                          <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-sm text-[#14110F]/70">
                            {service.features.map((feat, i) => (
                              <li key={feat} className="flex items-center gap-2">
                                {i > 0 && (
                                  <span className="h-1 w-1 rounded-full bg-[#C1121F]" aria-hidden />
                                )}
                                {feat}
                              </li>
                            ))}
                          </ul>
                        )}

                        <p className="mt-3 text-xs text-[#14110F]/55">{service.availabilityNote}</p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                        <span className="font-editorial text-3xl leading-none tabular-nums text-[#C1121F]">
                          {service.price || 'Consulte'}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <AddToCartButton
                            serviceId={service.id}
                            title={service.title}
                            price={service.price}
                          />
                          <Link
                            to={`/simule?solucao=${encodeURIComponent(service.title)}`}
                            className="inline-flex items-center gap-2 rounded-full bg-[#14110F] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#C1121F] whitespace-nowrap"
                          >
                            Pedir
                            <ArrowRight className="h-4 w-4 text-[#F7C331]" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}

          <p className="mt-8 text-xs text-[#14110F]/60">
            Preços sujeitos a alteração sem aviso prévio. Confirme pelo WhatsApp antes de pedir.
          </p>
        </div>
      </section>
    </>
  );
}
