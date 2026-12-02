import { useSearchParams } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { LeadForm } from '../components/LeadForm.tsx';
import { SeoHead } from '../components/SeoHead.tsx';

export function SimulatePage() {
  const [searchParams] = useSearchParams();
  const initialSolution = searchParams.get('solucao') || '';

  return (
    <>
      <SeoHead
        title="Simule sua Solução"
        description="Envie sua solicitação para atendimento consultivo na JC Soluções Financeiras com segurança LGPD e retorno personalizado."
      />

      <section className="bg-[#071B33] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D6AD60]">
            Atendimento Personalizado
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold text-white sm:text-5xl">
            Simule sua Solução
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Compartilhe seu objetivo e o melhor horário para conversarmos. Nossa equipe retorna com uma leitura clara das alternativas compatíveis com o seu perfil.
          </p>
        </div>
      </section>

      <section className="bg-[#F4F6F8] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="rounded-xl border border-[#071B33]/10 bg-white p-6 sm:p-9">
                <LeadForm
                  source="simulacao"
                  initialSolution={initialSolution}
                  submitLabel="Enviar minha solicitação"
                  showCompanyField={false}
                  showDocumentField={true}
                  showSimulationFields={true}
                />
              </div>
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-xl border border-[#071B33]/10 bg-white p-6">
                <ShieldCheck className="h-6 w-6 text-[#123B63]" />
                <h2 className="mt-3 font-editorial text-xl font-semibold text-[#071B33]">
                  Ambiente Seguro e LGPD
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#071B33]/75">
                  O campo de CPF ou CNPJ é opcional nesta etapa. Seus dados nunca são expostos publicamente e são acessados exclusivamente por profissionais autorizados para atendimento à sua solicitação.
                </p>
              </div>

              <div className="rounded-xl border border-[#071B33]/10 bg-white p-6">
                <ShieldAlert className="h-6 w-6 text-[#B88F42]" />
                <h2 className="mt-3 font-editorial text-xl font-semibold text-[#071B33]">
                  Compromisso de Transparência
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#071B33]/75">
                  Esta solicitação não constitui aprovação automática de crédito nem oferta de taxa garantida. Todas as condições, disponibilidade de produtos e prazos passam por confirmação da equipe JC e análise individual.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
