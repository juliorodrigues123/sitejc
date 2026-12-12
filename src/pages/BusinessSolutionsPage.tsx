import { Beer, IceCream, Sandwich, Utensils } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { LeadForm } from '../components/LeadForm.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';

export function BusinessSolutionsPage() {
  const { services } = useSite();
  const extras = services.filter(
    (s) => s.isActive && s.category !== 'Hambúrgueres',
  );

  const areas = [
    {
      icon: Sandwich,
      title: 'Combos',
      text: 'Hambúrguer + fritas + bebida com desconto. Individual para um e Casal para dividir.',
    },
    {
      icon: Utensils,
      title: 'Porções',
      text: 'Fritas da casa e fritas com cheddar e bacon, feitas para dividir na mesa.',
    },
    {
      icon: Beer,
      title: 'Bebidas',
      text: 'Refrigerantes lata sempre gelados para acompanhar o lanche.',
    },
    {
      icon: IceCream,
      title: 'Sobremesas',
      text: 'Milkshake cremoso de 400ml feito na hora com sorvete de verdade.',
    },
  ];

  return (
    <>
      <SeoHead
        title="Combos e Porções"
        description="Combos, porções, bebidas e sobremesas da Hamburgueria do Zé: Combo Individual, Combo Casal, fritas com cheddar e bacon, milkshake e mais — com preços."
      />

      <section className="bg-[#14110F] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C1121F]">
                Combos · Porções · Bebidas
              </p>
              <h1 className="mt-3 font-editorial text-4xl uppercase leading-none text-white sm:text-5xl">
                Para dividir na mesa — ou para não dividir nada.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-white/80">
                Combos a partir de R$ 39,90, fritas cobertas de cheddar e bacon e milkshake de 400ml. Monte o pedido do seu jeito e confirme pelo WhatsApp.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <EditorialImage
                  src=""
                  alt="Porção de fritas com cheddar e bacon"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Porções para dividir"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F6F2EA] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {areas.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  delay={(index % 4) * 0.07}
                  className="rounded-2xl border border-[#14110F]/10 bg-white p-7"
                >
                  <Icon className="h-6 w-6 text-[#C1121F]" />
                  <h2 className="mt-4 font-editorial text-xl uppercase text-[#14110F]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#14110F]/75">{item.text}</p>
                </Reveal>
              );
            })}
          </div>

          {/* Items with price */}
          {extras.length > 0 && (
            <div className="mt-14">
              <h2 className="font-editorial text-3xl uppercase leading-none text-[#14110F] sm:text-4xl">
                Cardápio de acompanhamentos
              </h2>
              <div className="mt-6 divide-y divide-[#14110F]/10 border-y-2 border-[#14110F]/15">
                {extras.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0">
                      <span className="font-editorial text-xl uppercase text-[#14110F]">
                        {item.title}
                      </span>
                      <span className="ml-2 text-xs font-bold uppercase tracking-wide text-[#C1121F]">
                        {item.category}
                      </span>
                      <p className="mt-1 text-sm text-[#14110F]/70">{item.description}</p>
                    </div>
                    <span className="shrink-0 font-editorial text-2xl tabular-nums text-[#C1121F]">
                      {item.price || 'Consulte'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dedicated order form */}
          <div className="mt-16 grid grid-cols-1 gap-10 rounded-2xl border border-[#14110F]/10 bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C1121F]">
                Faça seu pedido
              </span>
              <h2 className="mt-2 font-editorial text-3xl uppercase leading-none text-[#14110F]">
                Montamos o seu pedido por aqui
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#14110F]/75">
                Preencha seus dados e o que deseja pedir. Confirmamos o pedido, o valor total e o tempo de preparo pelos canais informados.
              </p>
              <div className="mt-6 border-t border-[#14110F]/10 pt-5 text-xs leading-relaxed text-[#14110F]/65">
                Preços e disponibilidade sujeitos a alteração. A confirmação do pedido e da entrega é feita pela equipe da casa.
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadForm
                source="empresas"
                initialSolution="Pedido de combos e porções"
                submitLabel="Enviar pedido"
                showCompanyField={false}
                showDocumentField={false}
                showSimulationFields={true}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
