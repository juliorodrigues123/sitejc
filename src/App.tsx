import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Layout } from './components/Layout.tsx';
import { SiteProvider } from './context/SiteContext.tsx';

// Code-splitting: o Firebase e o painel administrativo só são baixados quando necessários.
const HomePage = lazy(() =>
  import('./pages/HomePage.tsx').then((m) => ({ default: m.HomePage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage })),
);
const SolutionsPage = lazy(() =>
  import('./pages/SolutionsPage.tsx').then((m) => ({ default: m.SolutionsPage })),
);
const PersonalSolutionsPage = lazy(() =>
  import('./pages/PersonalSolutionsPage.tsx').then((m) => ({ default: m.PersonalSolutionsPage })),
);
const BusinessSolutionsPage = lazy(() =>
  import('./pages/BusinessSolutionsPage.tsx').then((m) => ({ default: m.BusinessSolutionsPage })),
);
const SimulatePage = lazy(() =>
  import('./pages/SimulatePage.tsx').then((m) => ({ default: m.SimulatePage })),
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage.tsx').then((m) => ({ default: m.BlogPage })),
);
const BlogPostPage = lazy(() =>
  import('./pages/BlogPage.tsx').then((m) => ({ default: m.BlogPostPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage })),
);
const LegalPages = lazy(() =>
  import('./pages/LegalPages.tsx').then((m) => ({ default: m.LegalPagesPage })),
);

const AdminPage = lazy(() =>
  import('./pages/AdminPage.tsx').then((m) => ({ default: m.AdminPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div
      className="flex min-h-[55vh] items-center justify-center px-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-[#14110F]/15 border-t-[#F7C331]" />
        <span className="text-xs font-medium tracking-wide text-[#14110F]/60">
          Carregando conteúdo…
        </span>
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      key={location.pathname}
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/quem-somos" element={<AboutPage />} />
        <Route path="/solucoes" element={<SolutionsPage />} />
        <Route path="/para-voce" element={<PersonalSolutionsPage />} />
        <Route path="/para-empresas" element={<BusinessSolutionsPage />} />
        <Route path="/simule" element={<SimulatePage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/contato" element={<ContactPage />} />
        <Route path="/privacidade" element={<LegalPages />} />
        <Route path="/termos" element={<LegalPages />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </motion.div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Layout>
            <Suspense fallback={<RouteFallback />}>
              <AnimatedRoutes />
            </Suspense>
          </Layout>
        </BrowserRouter>
      </SiteProvider>
    </ErrorBoundary>
  );
}
