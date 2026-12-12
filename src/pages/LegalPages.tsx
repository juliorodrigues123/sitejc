import { useLocation } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';

/** Roteia /privacidade e /termos para o texto legal correspondente. */
export function LegalPagesPage() {
  const { pathname } = useLocation();
  return pathname === '/termos' ? <TermsOfUsePage /> : <PrivacyPolicyPage />;
}

export function PrivacyPolicyPage() {
  const { settings } = useSite();

  return (
    <>
      <SeoHead
        title="Política de Privacidade e LGPD"
        description="Política de privacidade e diretrizes de tratamento de dados pessoais conforme a LGPD na Hamburgueria do Zé."
      />
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C1121F]">
            Conformidade LGPD
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#14110F]">
            Política de Privacidade e Tratamento de Dados
          </h1>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            A <strong>{settings?.companyName || 'Hamburgueria do Zé'}</strong> adota práticas transparentes e seguras para proteger os dados pessoais coletados em seus formulários digitais, em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD).
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#14110F] pt-2">
            1. Dados coletados e finalidade
          </h2>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            Coletamos exclusivamente informações fornecidas voluntariamente por você nos formulários de pedido ou contato (como nome, telefone/WhatsApp, e-mail, endereço de entrega quando informado e descrição do pedido), com a finalidade única de processar seu pedido, retornar o seu contato e prestar o atendimento solicitado.
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#14110F] pt-2">
            2. Sigilo, armazenamento e acesso restrito
          </h2>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            Nenhum dado pessoal de visitantes ou clientes é exibido publicamente. O acesso às solicitações recebidas é restrito a colaboradores autorizados mediante autenticação segura, sendo vedada a comercialização de dados pessoais a terceiros.
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#14110F] pt-2">
            3. Direitos do titular dos dados
          </h2>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            Você pode solicitar confirmação de tratamento, atualização, correção ou eliminação dos seus dados pessoais a qualquer momento através do e-mail comercial{' '}
            <a
              href={`mailto:${settings?.commercialEmail || 'contato@hamburgueriadoze.com.br'}`}
              className="font-semibold text-[#C1121F] underline"
            >
              {settings?.commercialEmail || 'contato@hamburgueriadoze.com.br'}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}

export function TermsOfUsePage() {
  const { settings } = useSite();

  return (
    <>
      <SeoHead
        title="Termos de Uso"
        description="Termos de uso e diretrizes de transparência das informações apresentadas no site da Hamburgueria do Zé."
      />
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C1121F]">
            Diretrizes de Uso
          </p>
          <h1 className="font-editorial text-4xl font-semibold text-[#14110F]">Termos de Uso</h1>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            Ao navegar no site institucional da <strong>{settings?.companyName || 'Hamburgueria do Zé'}</strong>, você concorda com as diretrizes descritas nestes Termos de Uso.
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#14110F] pt-2">
            1. Natureza informativa
          </h2>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            As informações institucionais, itens do cardápio e conteúdos do blog têm caráter informativo. Preços, disponibilidade e prazos de preparo e entrega podem variar e só são confirmados no momento do pedido. O envio de um pedido pelo site não o conclui até a confirmação pela equipe da casa.
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#14110F] pt-2">
            2. Confirmação de disponibilidade
          </h2>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            A disponibilidade de cada item do cardápio, os ingredientes e as condições de preparo e entrega dependem de confirmação pela equipe da Hamburgueria do Zé no momento do pedido.
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#14110F] pt-2">
            3. Propriedade intelectual e uso adequado
          </h2>
          <p className="text-sm leading-relaxed text-[#14110F]/80">
            É proibido utilizar ferramentas automatizadas para envio abusivo de formulários ou coleta não autorizada de conteúdo. Para dúvidas, contate{' '}
            <a
              href={`mailto:${settings?.commercialEmail || 'contato@hamburgueriadoze.com.br'}`}
              className="font-semibold text-[#C1121F] underline"
            >
              {settings?.commercialEmail || 'contato@hamburgueriadoze.com.br'}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
