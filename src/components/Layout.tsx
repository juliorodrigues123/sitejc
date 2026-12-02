import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { buildWhatsappLink } from '../lib/validation.ts';

const SOLUTION_LINKS = [
  {
    to: '/solucoes',
    label: 'Nossas Soluções',
    hint: 'Catálogo completo por categoria',
  },
  {
    to: '/para-voce',
    label: 'Soluções para Você',
    hint: 'Projetos, organização e crédito pessoal',
  },
  {
    to: '/para-empresas',
    label: 'Soluções para Empresas',
    hint: 'Capital de giro, expansão e fluxo de caixa',
  },
  {
    to: '/simule',
    label: 'Simule sua Solução',
    hint: 'Envie sua solicitação em poucos passos',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [lgpdBannerDismissed, setLgpdBannerDismissed] = useState(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const whatsappUrl = settings?.whatsappNumber
    ? buildWhatsappLink(settings.whatsappNumber, settings.whatsappDefaultMessage)
    : null;

  const navLinks = [
    { to: '/quem-somos', label: 'Quem Somos' },
    { to: '/blog', label: 'Blog' },
    { to: '/contato', label: 'Contato' },
  ];

  // Fecha o menu suspenso ao navegar, ao pressionar Esc ou ao clicar fora.
  useEffect(() => {
    setSolutionsOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!solutionsOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSolutionsOpen(false);
    };
    const handleClick = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('[data-solutions-menu]')) {
        setSolutionsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('click', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('click', handleClick);
    };
  }, [solutionsOpen]);

  const handleWhatsappClick = () => {
    if (whatsappUrl) {
      window.location.assign(whatsappUrl);
    } else {
      setWhatsappModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#071B33]">
      {/* Fixed 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#071B33]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-[#071B33] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
          >
            JC Soluções Financeiras
          </Link>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#071B33] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#D6AD60]'
                    : 'text-[#071B33]/75 hover:text-[#071B33]'
                }`
              }
            >
              Início
            </NavLink>

            {/* Menu suspenso de Soluções */}
            <div className="relative shrink-0" data-solutions-menu>
              <button
                type="button"
                onClick={() => setSolutionsOpen((prev) => !prev)}
                aria-expanded={solutionsOpen}
                aria-haspopup="menu"
                className={`relative inline-flex items-center gap-1 py-1 text-sm font-medium transition-colors whitespace-nowrap ${
                  location.pathname === '/solucoes' ||
                  location.pathname === '/para-voce' ||
                  location.pathname === '/para-empresas'
                    ? 'text-[#071B33] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#D6AD60]'
                    : 'text-[#071B33]/75 hover:text-[#071B33]'
                }`}
              >
                Soluções
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    solutionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {solutionsOpen && (
                <div
                  role="menu"
                  className="absolute left-1/2 top-full z-50 mt-3 w-72 -translate-x-1/2 overflow-hidden rounded-xl border border-[#071B33]/10 bg-white p-2 shadow-xl"
                >
                  {SOLUTION_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setSolutionsOpen(false)}
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F4F6F8]"
                    >
                      <span className="block text-sm font-semibold text-[#071B33]">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#071B33]/60">{item.hint}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#071B33] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#D6AD60]'
                      : 'text-[#071B33]/75 hover:text-[#071B33]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/simule"
              className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#071B33] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123B63] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
            >
              Simule sua Solução
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#071B33]/15 text-[#071B33] lg:hidden hover:bg-[#F4F6F8]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-[#071B33]/10 bg-white px-4 pb-6 pt-3 shadow-lg">
            <nav className="flex flex-col gap-1" aria-label="Menu mobile">
              {[
                { to: '/', label: 'Início' },
                { to: '/quem-somos', label: 'Quem Somos' },
                { to: '/solucoes', label: 'Nossas Soluções' },
                { to: '/para-voce', label: 'Soluções para Você' },
                { to: '/para-empresas', label: 'Soluções para Empresas' },
                { to: '/blog', label: 'Blog e Conteúdos' },
                { to: '/contato', label: 'Contato' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? 'bg-[#F4F6F8] text-[#071B33]'
                      : 'text-[#071B33]/80 hover:bg-[#F4F6F8]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/simule"
                onClick={() => setMobileOpen(false)}
                className="mt-3 inline-flex items-center justify-center rounded-md bg-[#071B33] px-4 py-3 text-sm font-semibold text-white"
              >
                Simule sua Solução
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#071B33] text-white border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <div className="font-editorial text-xl font-semibold text-white">
                {settings?.companyName || 'JC Soluções Financeiras'}
              </div>
              <p className="text-sm leading-relaxed text-white/75">
                Consultoria e direcionamento em soluções financeiras para pessoas físicas e empresas, com transparência, responsabilidade e atendimento humanizado.
              </p>
              <p className="text-xs leading-relaxed text-[#D6AD60]/90">
                As análises realizadas não constituem garantia de aprovação automática de crédito ou taxa fixa sem confirmação prévia.
              </p>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#D6AD60] mb-4">
                Institucional
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Início
                  </Link>
                </li>
                <li>
                  <Link to="/quem-somos" className="hover:text-white transition-colors">
                    Quem Somos
                  </Link>
                </li>
                <li>
                  <Link to="/solucoes" className="hover:text-white transition-colors">
                    Nossas Soluções
                  </Link>
                </li>
                <li>
                  <Link to="/para-voce" className="hover:text-white transition-colors">
                    Soluções para Você
                  </Link>
                </li>
                <li>
                  <Link to="/para-empresas" className="hover:text-white transition-colors">
                    Soluções para Empresas
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#D6AD60] mb-4">
                Atendimento e Conteúdo
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link to="/simule" className="hover:text-white transition-colors">
                    Simule sua Solução
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white transition-colors">
                    Blog e Conteúdos
                  </Link>
                </li>
                <li>
                  <Link to="/contato" className="hover:text-white transition-colors">
                    Contato
                  </Link>
                </li>
                <li>
                  <Link to="/privacidade" className="hover:text-white transition-colors">
                    Política de Privacidade (LGPD)
                  </Link>
                </li>
                <li>
                  <Link to="/termos" className="hover:text-white transition-colors">
                    Termos de Uso
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#D6AD60] mb-4">
                Canais Comerciais
              </h3>
              <div className="space-y-2.5 text-sm text-white/80">
                <p>
                  <span className="block text-xs text-white/55">E-mail comercial</span>
                  <a
                    href={`mailto:${settings?.commercialEmail || 'contato@jcsolucoesfinanceiras.com.br'}`}
                    className="hover:text-white underline-offset-2 hover:underline break-all"
                  >
                    {settings?.commercialEmail || 'contato@jcsolucoesfinanceiras.com.br'}
                  </a>
                </p>
                {settings?.phone && (
                  <p>
                    <span className="block text-xs text-white/55">Telefone</span>
                    <span className="tabular-nums">{settings.phone}</span>
                  </p>
                )}
                {settings?.businessHours && (
                  <p>
                    <span className="block text-xs text-white/55">Horário de atendimento</span>
                    <span>{settings.businessHours}</span>
                  </p>
                )}
                <div className="pt-2">
                  <Link
                    to="/admin"
                    className="text-xs font-medium text-white/60 hover:text-[#D6AD60] transition-colors"
                  >
                    Área Administrativa
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} JC Soluções Financeiras. Todos os direitos reservados.</p>
            <p>Dados tratados em conformidade com a Lei Geral de Proteção de Dados (LGPD).</p>
          </div>
        </div>
      </footer>

      {/* Discreet LGPD Notice (non-intrusive, dismissible, excluded on /admin) */}
      {!lgpdBannerDismissed && location.pathname !== '/admin' && (
        <div className="fixed bottom-4 left-4 z-30 hidden sm:flex max-w-md items-center gap-4 rounded-lg border border-[#071B33]/15 bg-white px-4 py-3 shadow-md">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#123B63]" />
          <p className="text-xs leading-relaxed text-[#071B33]/80">
            Tratamos seus dados pessoais com segurança conforme a{' '}
            <Link to="/privacidade" className="font-semibold text-[#123B63] underline">
              LGPD
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={() => setLgpdBannerDismissed(true)}
            className="shrink-0 rounded-md bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#071B33] hover:bg-[#071B33]/10 whitespace-nowrap"
          >
            Entendi
          </button>
        </div>
      )}

      {/* Floating WhatsApp Button (compact corner action, respects 15% mobile sticky cap) */}
      {location.pathname !== '/admin' && (
        <button
          type="button"
          onClick={handleWhatsappClick}
          aria-label="Atendimento via WhatsApp"
          className="fixed bottom-4 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#071B33] px-4 text-xs font-semibold text-white shadow-lg border border-[#D6AD60]/60 transition-transform duration-150 hover:scale-[1.02] hover:bg-[#123B63] focus-visible:outline-2 focus-visible:outline-[#D6AD60]"
        >
          <MessageCircle className="h-4 w-4 text-[#D6AD60]" />
          <span className="hidden sm:inline whitespace-nowrap">Falar por WhatsApp</span>
        </button>
      )}

      {/* Modal when WhatsApp number is still provisional/unconfigured */}
      {whatsappModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071B33]/60 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-[#071B33]/10">
            <div className="flex items-start justify-between gap-4">
              <h2 id="wa-modal-title" className="font-editorial text-xl font-semibold text-[#071B33]">
                Atendimento JC Soluções Financeiras
              </h2>
              <button
                type="button"
                onClick={() => setWhatsappModalOpen(false)}
                aria-label="Fechar aviso"
                className="rounded-md p-1 text-[#071B33]/60 hover:bg-[#F4F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#071B33]/80">
              O número oficial de WhatsApp ainda não foi cadastrado no painel administrativo. Você pode enviar sua solicitação diretamente pelo nosso formulário prioritário ou por e-mail comercial.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setWhatsappModalOpen(false);
                  navigate('/contato');
                }}
                className="rounded-md border border-[#071B33]/20 px-4 py-2 text-xs font-semibold text-[#071B33] hover:bg-[#F4F6F8]"
              >
                Ir para Contato
              </button>
              <button
                type="button"
                onClick={() => {
                  setWhatsappModalOpen(false);
                  navigate('/simule');
                }}
                className="rounded-md bg-[#071B33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123B63]"
              >
                Simular Solução
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
