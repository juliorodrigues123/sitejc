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
        title="Faça seu Pedido"
        description="Envie seu pedido para a Hamburgueria do Zé com segurança LGPD e confirmação pelos canais oficiais."
      />

      <section className="bg-[#14110F] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F7C331]">
            Pedidos e Atendimento
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold text-white sm:text-5xl">
            Faça seu Pedido
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
            Monte seu pedido no cardápio (dá para juntar hambúrguer, porção e refrigerante) ou conte aqui o que você quer. Confirmamos o pedido, o valor e o tempo de preparo pelos canais informados.
          </p>
        </div>
      </section>

      <section className="bg-[#F6F2EA] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6 sm:p-9">
                <LeadForm
                  source="simulacao"
                  initialSolution={initialSolution}
                  submitLabel="Enviar meu pedido"
                  showCompanyField={false}
                  showDocumentField={false}
                  showSimulationFields={true}
                />
              </div>
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6">
                <ShieldCheck className="h-6 w-6 text-[#C1121F]" />
                <h2 className="mt-3 font-editorial text-xl font-semibold text-[#14110F]">
                  Ambiente Seguro e LGPD
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#14110F]/75">
                  Seus dados de contato nunca são expostos publicamente e são acessados exclusivamente pela equipe autorizada para processar o seu pedido.
                </p>
              </div>

              <div className="rounded-xl border border-[#14110F]/10 bg-white p-6">
                <ShieldAlert className="h-6 w-6 text-[#E0A800]" />
                <h2 className="mt-3 font-editorial text-xl font-semibold text-[#14110F]">
                  Confirmação antes de tudo
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#14110F]/75">
                  O envio do formulário não conclui o pedido. Preço total, tempo de preparo e entrega são confirmados pela equipe antes de você pagar.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
