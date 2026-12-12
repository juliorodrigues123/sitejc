import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useSite } from '../context/SiteContext.tsx';

export function AboutPage() {
  const { institutional } = useSite();

  return (
    <>
      <SeoHead
        title="Quem Somos"
        description="Conheça a história, missão, visão e valores da Hamburgueria do Zé — hambúrguer artesanal feito na hora."
      />

      <section className="bg-[#14110F] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F7C331]">
            Quem Somos
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial text-4xl font-semibold leading-tight text-white sm:text-5xl">
            {institutional?.aboutTitle || 'Feito na hora, servido com orgulho.'}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80">
            Carne fresca, pão brioche e chapa quente — desde o primeiro dia, servindo hambúrguer de verdade sem enrolação.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-editorial text-3xl font-semibold text-[#14110F]">
                Nossa História e Propósito
              </h2>
              <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-[#14110F]/80">
                {institutional?.aboutHistory}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-[#14110F]/10">
                <EditorialImage
                  src=""
                  alt="Chapa quente da Hamburgueria do Zé"
                  aspectClassName="aspect-[4/3]"
                  fallbackLabel="Hamburgueria do Zé"
                />
              </div>
            </div>
          </div>

          {/* Mission, Vision */}
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-xl border border-[#14110F]/10 bg-[#F4F6F8] p-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#C1121F]">
                Nossa Missão
              </span>
              <p className="mt-3 font-editorial text-xl leading-relaxed text-[#14110F]">
                {institutional?.aboutMission}
              </p>
            </div>

            <div className="rounded-xl border border-[#14110F]/10 bg-[#F4F6F8] p-8">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#C1121F]">
                Nossa Visão
              </span>
              <p className="mt-3 font-editorial text-xl leading-relaxed text-[#14110F]">
                {institutional?.aboutVision}
              </p>
            </div>
          </div>

          {/* Values & Commitment */}
          <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-editorial text-3xl font-semibold text-[#14110F]">
                Nossos Valores
              </h2>
              <ul className="mt-6 space-y-4">
                {(institutional?.aboutValues || []).map((val) => (
                  <li key={val} className="flex items-start gap-3 text-base text-[#14110F]/85">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#F7C331]" />
                    <span>{val}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl bg-[#14110F] p-8 text-white">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#F7C331]">
                  Nosso Compromisso com Você
                </span>
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-white">
                  Orientação responsável, sem promessas vazias.
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-white/80">
                  {institutional?.aboutCommitment}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/solucoes"
                    className="inline-flex items-center gap-2 rounded-md bg-[#F7C331] px-5 py-2.5 text-sm font-semibold text-[#14110F] hover:bg-[#e1be79]"
                  >
                    Descubra suas possibilidades
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contato"
                    className="inline-flex items-center justify-center rounded-md border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    Fale com nossa equipe
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
