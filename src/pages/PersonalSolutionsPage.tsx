import { Link } from 'react-router-dom';
import { ArrowRight, Beef, Flame, Leaf, Wheat } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { AddToCartButton } from '../components/AddToCartButton.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';
import { menuImageFor } from '../lib/menuImages.ts';

export function PersonalSolutionsPage() {
  const { services } = useSite();
  const burgers = services.filter((s) => s.isActive && s.category === 'Hambúrgueres');

  const pillars = [
    {
      icon: Beef,
      title: 'Carne 180g na brasa',
      text: 'Carne bovina fresca moída no dia e grelhada na chapa na hora do pedido — sem conservantes.',
    },
    {
      icon: Wheat,
      title: 'Pão brioche fresco',
      text: 'Pão macio e levemente doce, tostado na chapa antes de montar o lanche.',
    },
    {
      icon: Flame,
      title: 'Feito na hora',
      text: 'Nada de lanche pronto esperando: seu pedido entra na chapa só depois que você pede.',
    },
    {
      icon: Leaf,
      title: 'Ingredientes frescos',
      text: 'Alface, tomate e cebola cortados todos os dias, com molhos preparados na casa.',
    },
  ];

  return (
    <>
      <SeoHead
        title="Hambúrgueres"
        description="Conheça os hambúrgueres artesanais da Hamburgueria do Zé: X-Tudo, Cheddar Bacon Duplo, Smash Clássico e Veggie — com preço e ingredientes."
      />

      <section className="bg-[#14110F] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C1121F]">
                Hambúrgueres · Direto da chapa
              </p>
              <h1 className="mt-3 font-editorial text-4xl uppercase leading-none text-white sm:text-5xl">
                Carne boa, chapa quente, lanche montado na hora.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-white/80">
                Quatro receitas da casa, todas com carne fresca e pão brioche. Escolha o seu, monte do seu jeito e chame no WhatsApp — a gente confirma tudo na hora.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/simule"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F7C331] px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-[#14110F] hover:bg-white"
                >
                  Faça seu pedido
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/solucoes"
                  className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-white/10"
                >
                  Ver cardápio completo
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <EditorialImage
                  src="/src/assets/images/hero-burger.jpg"
                  alt="Hambúrguer artesanal montado na hora"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Carne 180g na brasa"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Burgers list */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
              As receitas da casa
            </p>
            <h2 className="mt-2 font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
              Escolha o seu hambúrguer
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {burgers.map((item, index) => (
              <Reveal
                key={item.id}
                delay={(index % 2) * 0.07}
                className="flex flex-col justify-between rounded-2xl border border-[#14110F]/10 bg-[#F6F2EA] p-7"
              >
                <div>
                  <div className="mb-5 overflow-hidden rounded-xl border border-[#14110F]/10">
                    <EditorialImage
                      src={menuImageFor(item.id)}
                      alt={item.title}
                      aspectClassName="aspect-[16/10]"
                      fallbackLabel=""
                    />
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-editorial text-3xl uppercase leading-none text-[#14110F]">
                      {item.title}
                    </h3>
                    <span className="font-editorial text-2xl leading-none tabular-nums text-[#C1121F]">
                      {item.price || 'Consulte'}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#14110F]/80">
                    {item.description}
                  </p>
                  {item.features.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-sm text-[#14110F]/70">
                      {item.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C1121F]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <AddToCartButton
                    serviceId={item.id}
                    title={item.title}
                    price={item.price}
                  />
                  <Link
                    to={`/simule?solucao=${encodeURIComponent(item.title)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#14110F] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#C1121F]"
                  >
                    Pedir esse
                    <ArrowRight className="h-4 w-4 text-[#F7C331]" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-[#F6F2EA] py-20 border-y border-[#14110F]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-4xl uppercase leading-none text-[#14110F] sm:text-5xl">
              O que não muda em nenhum lanche
            </h2>
            <p className="mt-3 text-base text-[#14110F]/75">
              Mesma receita, mesmo cuidado, do X-Tudo ao Veggie.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  delay={(index % 4) * 0.07}
                  className="rounded-2xl border border-[#14110F]/10 bg-white p-7"
                >
                  <Icon className="h-6 w-6 text-[#C1121F]" />
                  <h3 className="mt-4 font-editorial text-xl uppercase text-[#14110F]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#14110F]/75">{item.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
