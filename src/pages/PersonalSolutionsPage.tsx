import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Home, PiggyBank, ShieldCheck, Target } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';

export function PersonalSolutionsPage() {
  const pillars = [
    {
      icon: Target,
      title: 'Realização de projetos pessoais',
      text: 'Planeje reformas, viagens, estudos ou investimentos familiares com clareza de prazos e parcelas que respeitam seu orçamento.',
    },
    {
      icon: PiggyBank,
      title: 'Organização financeira',
      text: 'Reestruture compromissos dispersos em uma estratégia única e sustentável para retomar fôlego mensal.',
    },
    {
      icon: Home,
      title: 'Aquisição de bens',
      text: 'Compare alternativas de financiamento e consórcio para conquistar imóveis ou veículos no ritmo certo para sua família.',
    },
    {
      icon: Compass,
      title: 'Planejamento de objetivos',
      text: 'Defina metas de médio e longo prazo com apoio consultivo para equilibrar reservas e novos passos.',
    },
    {
      icon: ShieldCheck,
      title: 'Busca por alternativas de crédito',
      text: 'Avaliação transparente de crédito pessoal, portabilidade ou operações com garantia conforme seu perfil real.',
    },
  ];

  return (
    <>
      <SeoHead
        title="Soluções para Você"
        description="Soluções financeiras pensadas para pessoas físicas: organização financeira, projetos pessoais, aquisição de bens e alternativas de crédito."
      />

      <section className="bg-[#071B33] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
                Pessoa Física · Soluções para Você
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Decisões financeiras tranquilas para cuidar dos seus planos pessoais.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-white/80">
                Seja para organizar suas finanças, realizar um sonho familiar ou comparar opções de crédito com calma, nossa equipe orienta você em linguagem simples e transparente.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/simule"
                  className="inline-flex items-center gap-2 rounded-md bg-[#D6AD60] px-6 py-3 text-sm font-semibold text-[#071B33] hover:bg-[#e1be79]"
                >
                  Solicite um atendimento
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/solucoes"
                  className="inline-flex items-center justify-center rounded-md border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Explorar catálogo completo
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-white/15">
                <EditorialImage
                  src="/src/assets/images/personal_finance_planning_1796166564557.jpg"
                  alt="Planejamento financeiro familiar em ambiente acolhedor"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Soluções para Você"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-3xl font-semibold text-[#071B33] sm:text-4xl">
              Possibilidades desenhadas para cada momento da sua vida
            </h2>
            <p className="mt-3 text-base text-[#071B33]/75">
              Sem jargões complicados: analisamos sua realidade antes de sugerir qualquer caminho.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pillars.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  delay={(index % 3) * 0.07}
                  className="flex flex-col justify-between rounded-xl border border-[#071B33]/10 bg-[#F4F6F8] p-7"
                >
                  <div>
                    <Icon className="h-6 w-6 text-[#123B63]" />
                    <h3 className="mt-4 font-editorial text-xl font-semibold text-[#071B33]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#071B33]/75">{item.text}</p>
                  </div>
                  <div className="mt-6">
                    <Link
                      to={`/simule?solucao=${encodeURIComponent(item.title)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123B63] hover:text-[#071B33]"
                    >
                      Quero saber mais
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
