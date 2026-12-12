import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_INSTITUTIONAL_CONTENT,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '../lib/defaultData.ts';
import type {
  AdminUserPublic,
  BlogPost,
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

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('Tempo de carregamento excedido.')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicBootstrapPayload | null>(DEFAULT_PAYLOAD);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUserPublic | null>(null);

  const refreshPublicData = useCallback(async () => {
    try {
      setError(null);
      const { api } = await loadFirebaseRuntime();
      const payload = await withTimeout(api.fetchPublicBootstrap(), BOOTSTRAP_TIMEOUT_MS);
      setData(payload);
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
              name: user.displayName || 'Administrador JC',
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
    await authFunctions.signInWithPopup(firebase.auth, firebase.googleProvider);
  }, []);

  const logoutAdmin = useCallback(async () => {
    const { authFunctions, firebase } = await loadFirebaseRuntime();
    await authFunctions.signOut(firebase.auth);
  }, []);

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
