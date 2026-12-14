import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_INSTITUTIONAL_CONTENT,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '../lib/defaultData.ts';
import { parseBrlAmount } from '../lib/pix.ts';
import type {
  AdminUserPublic,
  BlogPost,
  CartItem,
  InstitutionalContent,
  PublicBootstrapPayload,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../shared/types.ts';

interface SiteContextValue {
  loading: boolean;
  error: string | null;
  settings: SiteSettings | null;
  institutional: InstitutionalContent | null;
  services: ServiceItem[];
  blogPosts: BlogPost[];
  testimonials: Testimonial[];
  refreshPublicData: () => Promise<void>;
  firebaseUser: User | null;
  authReady: boolean;
  isAuthorizedAdmin: boolean;
  adminUser: AdminUserPublic | null;
  signInWithGoogle: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  /** Carrinho de pedido (itens do cardápio com preço fixo). */
  cart: CartItem[];
  addToCart: (item: { serviceId: string; title: string; price: string }) => void;
  setCartQuantity: (serviceId: string, quantity: number) => void;
  removeFromCart: (serviceId: string) => void;
  clearCart: () => void;
  cartCount: number;
  /** Soma dos itens do carrinho em reais (ex.: 38.9). */
  cartTotal: number;
}

/**
 * O Firebase é carregado de forma assíncrona: o React pinta a primeira versão do site
 * com o conteúdo padrão e só depois baixa o SDK de autenticação/Firestore.
 */
interface FirebaseRuntime {
  authFunctions: typeof import('firebase/auth');
  firestoreFunctions: typeof import('firebase/firestore');
  firebase: typeof import('../lib/firebase.ts');
  api: typeof import('../lib/firestoreApi.ts');
}

let runtimePromise: Promise<FirebaseRuntime> | null = null;

function loadFirebaseRuntime(): Promise<FirebaseRuntime> {
  if (!runtimePromise) {
    runtimePromise = Promise.all([
      import('firebase/auth'),
      import('firebase/firestore'),
      import('../lib/firebase.ts'),
      import('../lib/firestoreApi.ts'),
    ])
      .then(([authFunctions, firestoreFunctions, firebase, api]) => ({
        authFunctions,
        firestoreFunctions,
        firebase,
        api,
      }))
      .catch((err) => {
        runtimePromise = null;
        throw err;
      });
  }
  return runtimePromise;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

/** Conteúdo publicável exibido imediatamente e usado como rede de segurança offline. */
const DEFAULT_PAYLOAD: PublicBootstrapPayload = {
  settings: DEFAULT_SITE_SETTINGS,
  institutional: DEFAULT_INSTITUTIONAL_CONTENT,
  services: DEFAULT_SERVICES,
  blogPosts: DEFAULT_BLOG_POSTS.filter((post) => post.published),
  testimonials: DEFAULT_TESTIMONIALS.filter((t) => t.published),
};

const BOOTSTRAP_TIMEOUT_MS = 8000;

const CART_STORAGE_KEY = 'hz-cart-v1';

/** Recupera o carrinho da sessão atual (navegador); Retorna lista vazia se inválido. */
function loadStoredCart(): CartItem[] {
  try {
    const raw = window.sessionStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof (item as CartItem).serviceId === 'string' &&
        typeof (item as CartItem).title === 'string' &&
        Number((item as CartItem).quantity) > 0,
    );
  } catch {
    return [];
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('Tempo de carregamento excedido.')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** Converte erros do Firebase Auth em mensagens claras em português para o painel. */
function describeAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const message = err instanceof Error ? err.message : '';

  if (message.includes('missing initial state') || code === 'auth/operation-not-supported-in-environment') {
    return (
      'O navegador não permitiu guardar a sessão de login. Isso costuma acontecer em janela anônima/privada ou com cookies e armazenamento bloqueados. ' +
      'Saia do modo anônimo, permita cookies para este site e para firebaseapp.com e tente novamente. Se continuar, use outro navegador (Edge ou Firefox).'
    );
  }
  if (code === 'auth/popup-blocked') {
    return 'O navegador bloqueou a janela de login. Permita pop-ups (pop-ups/avançados) deste site e clique em "Entrar com Google" novamente.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'A janela de login foi fechada antes de concluir. Clique em "Entrar com Google" para tentar novamente.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Este domínio não está autorizado no Firebase. Cadastre-o em Configurações do projeto → Authentication → Domínios autorizados.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'O login com Google está desativado neste projeto Firebase. Ative em Authentication → Sign-in method → Google.';
  }
  if (code === 'auth/invalid-api-key') {
    return 'Chave de API do Firebase inválida. Confira o arquivo firebase-applet-config.json.';
  }
  return (
    'Não foi possível concluir o login com o Google. Verifique as permissões de pop-up e de cookies do navegador e tente novamente.' +
    (code ? ` (Código: ${code})` : '')
  );
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicBootstrapPayload | null>(DEFAULT_PAYLOAD);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUserPublic | null>(null);

  // Carrinho de pedido: persistido na sessão para não sumir ao navegar ou recarregar.
  const [cart, setCart] = useState<CartItem[]>(loadStoredCart);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Armazenamento indisponível (modo restrito): o carrinho vive só na memória.
    }
  }, [cart]);

  const refreshPublicData = useCallback(async () => {
    try {
      setError(null);
      const { api } = await loadFirebaseRuntime();
      const bootstrap = api.fetchPublicBootstrap();
      // Aplica o payload assim que ele chegar — mesmo depois do timeout de exibição.
      // Sem isso, conexões lentas (celular na primeira carga) ficariam presas no
      // conteúdo padrão e perderiam WhatsApp e chave Pix.
      void bootstrap
        .then((payload) => {
          setData(payload);
          setError(null);
        })
        .catch(() => undefined);
      await withTimeout(bootstrap, BOOTSTRAP_TIMEOUT_MS);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar dados do Firestore.';
      console.warn('[Hamburgueria do Zé] Bootstrap indisponível; mantendo conteúdo padrão.', message);
      setError(message);
      setData((current) => current ?? DEFAULT_PAYLOAD);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Deixa o primeiro paint acontecer antes de puxar o SDK do Firebase.
    const timer = window.setTimeout(() => void refreshPublicData(), 0);
    return () => window.clearTimeout(timer);
  }, [refreshPublicData]);

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;

    void (async () => {
      try {
        const { authFunctions, firestoreFunctions, firebase, api } = await loadFirebaseRuntime();
        if (disposed) return;

        unsubscribe = authFunctions.onAuthStateChanged(firebase.auth, async (user) => {
          setFirebaseUser(user);

          if (!user || !user.emailVerified) {
            setIsAuthorizedAdmin(false);
            setAdminUser(null);
            setAuthReady(true);
            return;
          }

          const isBootstrapped =
            user.email?.toLowerCase() === firebase.BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
          let authorized = isBootstrapped;

          if (!authorized) {
            try {
              const adminDoc = await firestoreFunctions.getDoc(
                firestoreFunctions.doc(firebase.db, 'admins', user.uid),
              );
              authorized = adminDoc.exists();
            } catch {
              authorized = false;
            }
          }

          if (authorized) {
            setIsAuthorizedAdmin(true);
            setAdminUser({
              id: user.uid,
              name: user.displayName || 'Administrador da Hamburgueria do Zé',
              email: user.email || '',
              role: 'admin',
              createdAt: user.metadata.creationTime || new Date().toISOString(),
            });
            // O seed é best-effort: uma falha de permissão não pode travar o painel.
            try {
              await api.seedInitialCmsIfNeeded();
            } catch (err) {
              console.warn('[Hamburgueria do Zé] Seed inicial do CMS não concluído.', err);
            }
            await refreshPublicData();
          } else {
            setIsAuthorizedAdmin(false);
            setAdminUser(null);
          }
          setAuthReady(true);
        });
      } catch (err) {
        console.warn('[Hamburgueria do Zé] Autenticação indisponível.', err);
        if (!disposed) setAuthReady(true);
      }
    })();

    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [refreshPublicData]);

  const signInWithGoogle = useCallback(async () => {
    const { authFunctions, firebase } = await loadFirebaseRuntime();
    try {
      await authFunctions.signInWithPopup(firebase.auth, firebase.googleProvider);
    } catch (err) {
      console.warn('[Hamburgueria do Zé] Falha no login com Google.', err);
      throw new Error(describeAuthError(err));
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    const { authFunctions, firebase } = await loadFirebaseRuntime();
    await authFunctions.signOut(firebase.auth);
  }, []);

  const addToCart = useCallback((item: { serviceId: string; title: string; price: string }) => {
    setCart((current) => {
      const existing = current.find((i) => i.serviceId === item.serviceId);
      if (existing) {
        return current.map((i) =>
          i.serviceId === item.serviceId ? { ...i, quantity: Math.min(i.quantity + 1, 99) } : i,
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  }, []);

  const setCartQuantity = useCallback((serviceId: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((i) => i.serviceId !== serviceId)
        : current.map((i) =>
            i.serviceId === serviceId ? { ...i, quantity: Math.min(quantity, 99) } : i,
          ),
    );
  }, []);

  const removeFromCart = useCallback((serviceId: string) => {
    setCart((current) => current.filter((i) => i.serviceId !== serviceId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, i) => sum + (Number(parseBrlAmount(i.price)) || 0) * i.quantity, 0),
    [cart],
  );

  return (
    <SiteContext.Provider
      value={{
        loading,
        error,
        settings: data?.settings ?? null,
        institutional: data?.institutional ?? null,
        services: data?.services ?? [],
        blogPosts: data?.blogPosts ?? [],
        testimonials: data?.testimonials ?? [],
        refreshPublicData,
        firebaseUser,
        authReady,
        isAuthorizedAdmin,
        adminUser,
        signInWithGoogle,
        logoutAdmin,
        cart,
        addToCart,
        setCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite deve ser utilizado dentro de SiteProvider');
  }
  return ctx;
}
