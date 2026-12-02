import { BarChart3, Briefcase, Building2, Layers, RefreshCw, TrendingUp } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { LeadForm } from '../components/LeadForm.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { SeoHead } from '../components/SeoHead.tsx';

export function BusinessSolutionsPage() {
  const corporateAreas = [
    {
      icon: RefreshCw,
      title: 'Capital de giro',
      text: 'Equilíbrio de curto e médio prazo para sustentar estoque, folha e ciclos entre recebimentos e pagamentos.',
    },
    {
      icon: Briefcase,
      title: 'Crédito empresarial',
      text: 'Estudo de linhas estruturadas compatíveis com o faturamento, porte e garantias da empresa.',
    },
    {
      icon: BarChart3,
      title: 'Planejamento financeiro',
      text: 'Organização de indicadores de caixa, cronograma de obrigações e previsão de necessidades de capital.',
    },
    {
      icon: TrendingUp,
      title: 'Expansão de negócios',
      text: 'Apoio na estruturação de recursos para novas unidades, equipamentos e modernização operacional.',
    },
    {
      icon: Layers,
      title: 'Reorganização financeira',
      text: 'Revisão de passivos onerosos e busca de alternativas para alongamento saudável de compromissos.',
    },
    {
      icon: Building2,
      title: 'Alternativas para fluxo de caixa',
      text: 'Análise consultiva para preservar liquidez e dar previsibilidade às decisões da diretoria.',
    },
  ];

  return (
    <>
      <SeoHead
        title="Soluções para Empresas"
        description="Soluções financeiras empresariais da JC: capital de giro, crédito PJ, planejamento financeiro, expansão e reorganização de fluxo de caixa."
      />

      <section className="bg-[#071B33] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
                Pessoa Jurídica · Soluções para Empresas
              </p>
              <h1 className="mt-3 font-editorial text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Estrutura financeira sólida para o próximo ciclo do seu negócio.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-white/80">
                Atendemos empreendedores, pequenas e médias empresas com foco em capital de giro, expansão planejada e equilíbrio de fluxo de caixa — sempre com análise técnica responsável.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-white/15">
                <EditorialImage
                  src="/src/assets/images/corporate_strategy_meeting_1796166565481.jpg"
                  alt="Reunião estratégica empresarial na JC Soluções Financeiras"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Soluções para Empresas"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {corporateAreas.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  delay={(index % 3) * 0.07}
                  className="rounded-xl border border-[#071B33]/10 bg-white p-7"
                >
                  <Icon className="h-6 w-6 text-[#123B63]" />
                  <h2 className="mt-4 font-editorial text-xl font-semibold text-[#071B33]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#071B33]/75">{item.text}</p>
                </Reveal>
              );
            })}
          </div>

          {/* Dedicated Corporate Lead Form */}
          <div className="mt-16 grid grid-cols-1 gap-10 rounded-xl border border-[#071B33]/10 bg-white p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#123B63]">
                Atendimento Empresarial
              </span>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#071B33]">
                Solicite uma análise para sua empresa
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#071B33]/75">
                Preencha os dados da empresa e o objetivo principal da operação. Nossa equipe avaliará o cenário e retornará pelos canais informados com total sigilo comercial.
              </p>
              <div className="mt-6 border-t border-[#071B33]/10 pt-5 text-xs leading-relaxed text-[#071B33]/65">
                A disponibilidade das linhas empresariais depende de análise cadastral, documentação societária e confirmação pela equipe JC.
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadForm
                source="empresas"
                initialSolution="Soluções Financeiras para Empresas"
                submitLabel="Solicitar atendimento empresarial"
                showCompanyField={true}
                showDocumentField={true}
                showSimulationFields={true}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
