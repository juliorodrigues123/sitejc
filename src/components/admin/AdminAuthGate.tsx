import { useState } from 'react';
import { Lock, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext.tsx';

export function AdminAuthGate() {
  const { authReady, firebaseUser, isAuthorizedAdmin, signInWithGoogle, logoutAdmin } = useSite();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a autenticação com o Google.',
      );
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-[#14110F]/70">
        Verificando sessão de autenticação...
      </div>
    );
  }

  if (firebaseUser && !isAuthorizedAdmin) {
    return (
      <section className="bg-[#F4F6F8] py-16 sm:py-24">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-xl border border-red-200 bg-white p-8 shadow-sm">
            <ShieldAlert className="h-9 w-9 text-red-700" />
            <h1 className="mt-4 font-editorial text-2xl font-semibold text-[#14110F]">
              Acesso não autorizado
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#14110F]/75">
              A conta <strong>{firebaseUser.email}</strong> não está cadastrada como administradora da Hamburgueria do Zé.
            </p>
            <div className="mt-4 rounded-md bg-[#F4F6F8] p-3 text-xs text-[#14110F]/75">
              <span className="block font-semibold text-[#14110F]">UID desta conta:</span>
              <code className="font-mono break-all select-all">{firebaseUser.uid}</code>
            </div>
            <button
              type="button"
              onClick={() => void logoutAdmin()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#14110F]/20 px-4 py-2.5 text-xs font-semibold text-[#14110F] hover:bg-[#F4F6F8]"
            >
              <LogOut className="h-4 w-4" />
              Sair e entrar com outra conta
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#F4F6F8] py-16 sm:py-24">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-xl border border-[#14110F]/10 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#14110F] text-[#F7C331]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-semibold text-[#14110F]">
                Painel Administrativo
              </h1>
              <p className="text-xs text-[#14110F]/65">
                Autenticação segura via Conta Google (Firebase Auth)
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#14110F]/75">
            Entre com a conta Google autorizada para gerenciar contatos recebidos, postagens do blog, depoimentos, serviços e dados comerciais.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#14110F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C1121F] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 text-[#F7C331]" />
            {loading ? 'Conectando...' : 'Entrar com Google'}
          </button>
        </div>
      </div>
    </section>
  );
}
