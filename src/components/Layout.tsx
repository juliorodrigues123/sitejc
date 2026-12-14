import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, MessageCircle, Minus, Plus, ShoppingCart, ShieldCheck, Trash2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { buildWhatsappLink } from '../lib/validation.ts';

const SOLUTION_LINKS = [
  {
    to: '/solucoes',
    label: 'Cardápio',
    hint: 'Hambúrgueres, combos e porções',
  },
  {
    to: '/para-voce',
    label: 'Hambúrgueres',
    hint: 'Carne 180g na brasa, na hora',
  },
  {
    to: '/para-empresas',
    label: 'Combos e Porções',
    hint: 'Para dividir com alguém',
  },
  {
    to: '/simule',
    label: 'Faça seu Pedido',
    hint: 'Monte o seu pedido em poucos passos',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    settings,
    cart,
    cartCount,
    cartTotal,
    setCartQuantity,
    removeFromCart,
    clearCart,
  } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [lgpdBannerDismissed, setLgpdBannerDismissed] = useState(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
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

  // Fecha a gaveta do carrinho ao pressionar Esc.
  useEffect(() => {
    if (!cartOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [cartOpen]);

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
    <div className="min-h-screen flex flex-col bg-white text-[#14110F]">
      {/* Fixed 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#14110F]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F7C331]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C1121F] text-sm font-bold text-[#F7C331]">
              Z
            </span>
            <span className="font-editorial text-lg sm:text-xl tracking-wide text-[#14110F]">
              HAMBURGUERIA DO ZÉ
            </span>
          </Link>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Navegação principal">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#14110F] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#F7C331]'
                    : 'text-[#14110F]/75 hover:text-[#14110F]'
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
                    ? 'text-[#14110F] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#F7C331]'
                    : 'text-[#14110F]/75 hover:text-[#14110F]'
                }`}
              >
                Cardápio
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    solutionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {solutionsOpen && (
                <div
                  role="menu"
                  className="absolute left-1/2 top-full z-50 mt-3 w-72 -translate-x-1/2 overflow-hidden rounded-xl border border-[#14110F]/10 bg-white p-2 shadow-xl"
                >
                  {SOLUTION_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setSolutionsOpen(false)}
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F4F6F8]"
                    >
                      <span className="block text-sm font-semibold text-[#14110F]">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#14110F]/60">{item.hint}</span>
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
                      ? 'text-[#14110F] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#F7C331]'
                      : 'text-[#14110F]/75 hover:text-[#14110F]'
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
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#C1121F] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#14110F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F7C331]"
            >
              Faça seu Pedido
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#14110F]/15 text-[#14110F] lg:hidden hover:bg-[#F4F6F8]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-[#14110F]/10 bg-white px-4 pb-6 pt-3 shadow-lg">
            <nav className="flex flex-col gap-1" aria-label="Menu mobile">
              {[
                { to: '/', label: 'Início' },
                { to: '/quem-somos', label: 'Quem Somos' },
                { to: '/solucoes', label: 'Cardápio' },
                { to: '/para-voce', label: 'Hambúrgueres' },
                { to: '/para-empresas', label: 'Combos e Porções' },
                { to: '/blog', label: 'Blog' },
                { to: '/contato', label: 'Contato' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? 'bg-[#F4F6F8] text-[#14110F]'
                      : 'text-[#14110F]/80 hover:bg-[#F4F6F8]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/simule"
                onClick={() => setMobileOpen(false)}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-[#C1121F] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white"
              >
                Faça seu Pedido
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[#14110F] text-white border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <div className="font-editorial text-xl font-semibold text-white">
                {settings?.companyName || 'Hamburgueria do Zé'}
              </div>
              <p className="text-sm leading-relaxed text-white/75">
                Hamburgueria artesanal com carne 180g na brasa, pão brioche fresco e o melhor preço da região. Peça pelo WhatsApp ou retire no balcão.
              </p>
              <p className="text-xs leading-relaxed text-[#F7C331]/90">
                Preços e disponibilidade sujeitos a alteração. Confirme seu pedido pelo WhatsApp.
              </p>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#F7C331] mb-4">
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
                    Cardápio
                  </Link>
                </li>
                <li>
                  <Link to="/para-voce" className="hover:text-white transition-colors">
                    Hambúrgueres
                  </Link>
                </li>
                <li>
                  <Link to="/para-empresas" className="hover:text-white transition-colors">
                    Combos e Porções
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#F7C331] mb-4">
                Pedidos e Conteúdo
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <Link to="/simule" className="hover:text-white transition-colors">
                    Faça seu Pedido
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white transition-colors">
                    Blog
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
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#F7C331] mb-4">
                Canais Comerciais
              </h3>
              <div className="space-y-2.5 text-sm text-white/80">
                <p>
                  <span className="block text-xs text-white/55">E-mail comercial</span>
                  <a
                    href={`mailto:${settings?.commercialEmail || 'contato@hamburgueriadoze.com.br'}`}
                    className="hover:text-white underline-offset-2 hover:underline break-all"
                  >
                    {settings?.commercialEmail || 'contato@hamburgueriadoze.com.br'}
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
                    className="text-xs font-medium text-white/60 hover:text-[#F7C331] transition-colors"
                  >
                    Área Administrativa
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Hamburgueria do Zé. Todos os direitos reservados.</p>
            <p>Dados tratados em conformidade com a Lei Geral de Proteção de Dados (LGPD).</p>
          </div>
        </div>
      </footer>

      {/* Discreet LGPD Notice (non-intrusive, dismissible, excluded on /admin) */}
      {!lgpdBannerDismissed && location.pathname !== '/admin' && (
        <div className="fixed bottom-4 left-4 z-30 hidden sm:flex max-w-md items-center gap-4 rounded-lg border border-[#14110F]/15 bg-white px-4 py-3 shadow-md">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#C1121F]" />
          <p className="text-xs leading-relaxed text-[#14110F]/80">
            Tratamos seus dados pessoais com segurança conforme a{' '}
            <Link to="/privacidade" className="font-semibold text-[#C1121F] underline">
              LGPD
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={() => setLgpdBannerDismissed(true)}
            className="shrink-0 rounded-md bg-[#F4F6F8] px-3 py-1.5 text-xs font-semibold text-[#14110F] hover:bg-[#14110F]/10 whitespace-nowrap"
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
          className="fixed bottom-4 right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-4 text-xs font-bold text-white shadow-lg border border-white/40 transition-transform duration-150 hover:scale-[1.02] hover:bg-[#1eb855] focus-visible:outline-2 focus-visible:outline-[#F7C331]"
        >
          <MessageCircle className="h-4 w-4 text-white" />
          <span className="hidden sm:inline whitespace-nowrap">Falar por WhatsApp</span>
        </button>
      )}

      {/* Floating Cart Button (mostra só quando há itens no pedido) */}
      {location.pathname !== '/admin' && cartCount > 0 && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`Abrir carrinho de pedido: ${cartCount} item(ns)`}
          className="fixed bottom-4 left-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#14110F] px-4 text-xs font-bold text-white shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-[#C1121F] focus-visible:outline-2 focus-visible:outline-[#F7C331]"
        >
          <ShoppingCart className="h-4 w-4 text-[#F7C331]" />
          <span className="tabular-nums">
            {cartCount} {cartCount === 1 ? 'item' : 'itens'}
          </span>
          <span className="hidden sm:inline tabular-nums text-white/80">
            · {cartTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
        </button>
      )}

      {/* Gaveta do carrinho de pedido */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#14110F]/60 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Seu pedido"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-editorial text-xl uppercase text-[#14110F]">Seu pedido</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Fechar carrinho"
                className="rounded-full border border-[#14110F]/15 p-1.5 text-[#14110F] hover:bg-[#F4F6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {cartCount === 0 ? (
              <p className="mt-4 text-sm text-[#14110F]/70">
                Seu carrinho está vazio. Adicione itens do cardápio para montar o pedido.
              </p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-[#14110F]/10">
                  {cart.map((item) => {
                    const unit = Number(
                      (item.price.replace(/\D/g, '') || '0') ,
                    ) / 100;
                    const lineTotal = unit * item.quantity;
                    return (
                      <li key={item.serviceId} className="py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#14110F]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs tabular-nums text-[#14110F]/60">
                              {item.price} cada
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.serviceId)}
                            aria-label={`Remover ${item.title} do pedido`}
                            className="shrink-0 rounded-full p-1.5 text-[#14110F]/50 hover:bg-[#F4F6F8] hover:text-[#C1121F]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center gap-1 rounded-full border border-[#14110F]/15">
                            <button
                              type="button"
                              onClick={() => setCartQuantity(item.serviceId, item.quantity - 1)}
                              aria-label={`Diminuir quantidade de ${item.title}`}
                              className="rounded-full p-1.5 text-[#14110F] hover:bg-[#F4F6F8]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-5 text-center text-sm font-semibold tabular-nums text-[#14110F]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => setCartQuantity(item.serviceId, item.quantity + 1)}
                              aria-label={`Aumentar quantidade de ${item.title}`}
                              className="rounded-full p-1.5 text-[#14110F] hover:bg-[#F4F6F8]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-bold tabular-nums text-[#C1121F]">
                            {lineTotal.toLocaleString('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            })}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-[#14110F]/10 pt-4">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#14110F]/60">
                    Total
                  </span>
                  <span className="font-editorial text-2xl tabular-nums text-[#C1121F]">
                    {cartTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-[#14110F]/55">
                  Preços fixos do cardápio. O total é confirmado pela equipe antes do pagamento.
                </p>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-semibold text-[#14110F]/60 underline underline-offset-2 hover:text-[#C1121F]"
                  >
                    Esvaziar carrinho
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/simule');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#14110F] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#C1121F]"
                  >
                    Finalizar pedido
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal when WhatsApp number is still provisional/unconfigured */}
      {whatsappModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14110F]/60 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-modal-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-[#14110F]/10">
            <div className="flex items-start justify-between gap-4">
              <h2 id="wa-modal-title" className="font-editorial text-xl font-semibold text-[#14110F]">
                Atendimento Hamburgueria do Zé
              </h2>
              <button
                type="button"
                onClick={() => setWhatsappModalOpen(false)}
                aria-label="Fechar aviso"
                className="rounded-md p-1 text-[#14110F]/60 hover:bg-[#F4F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#14110F]/80">
              O número oficial de WhatsApp ainda não foi cadastrado no painel administrativo. Você pode enviar seu pedido diretamente pelo formulário do site ou por e-mail comercial.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setWhatsappModalOpen(false);
                  navigate('/contato');
                }}
                className="rounded-md border border-[#14110F]/20 px-4 py-2 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
              >
                Ir para Contato
              </button>
              <button
                type="button"
                onClick={() => {
                  setWhatsappModalOpen(false);
                  navigate('/simule');
                }}
                className="rounded-md bg-[#14110F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C1121F]"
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
