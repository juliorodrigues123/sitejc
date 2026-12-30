import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';

/**
 * Página 404 do site: explica o erro e oferece saídas reais (cardápio, início).
 */
export function NotFoundPage() {
  return (
    <main className="relative overflow-hidden bg-[#14110F] px-5 py-24 text-[#FDF8EE] sm:py-32">
      <SeoHead
        title="Página não encontrada"
        description="A página que você procura não existe ou foi movida. Volte ao cardápio da Hamburgueria do Zé."
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-[#C1121F]/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-[320px] w-[320px] rounded-full bg-[#F7C331]/12 blur-[130px]"
      />

      <div className="relative mx-auto max-w-2xl text-center">
        <p className="font-display text-[96px] leading-none tracking-tight text-[#F7C331] sm:text-[140px]">404</p>
        <h1 className="mt-4 font-display text-3xl uppercase tracking-wide sm:text-4xl">
          Essa página saiu do cardápio
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#FDF8EE]/70 sm:text-base">
          O link pode estar desatualizado ou a página foi movida. Sem drama: o hambúrguer segue na
          brasa — é só voltar para o início.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#F7C331] px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-[#14110F] transition hover:-translate-y-0.5 hover:bg-[#ffd25e]"
          >
            <Home className="h-4 w-4" />
            Voltar ao início
          </Link>
          <Link
            to="/solucoes"
            className="inline-flex items-center gap-2 rounded-full border border-[#FDF8EE]/30 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-[#FDF8EE] transition hover:border-[#FDF8EE] hover:bg-white/5"
          >
            <ArrowLeft className="h-4 w-4" />
            Ver o cardápio
          </Link>
        </div>
      </div>
    </main>
  );
}
