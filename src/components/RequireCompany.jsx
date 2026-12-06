import { Link, Navigate } from "react-router-dom";
import { Loader2, ShieldOff, LogOut, Clock3 } from "lucide-react";
import { useTenant } from "@/lib/TenantContext";
import { useAuth } from "@/lib/AuthContext";
import SuspendedNotice from "@/components/SuspendedNotice";

export function FullScreenLoading({ label = "Carregando seu ambiente..." }) {
  return (
    <div className="min-h-screen grid place-items-center bg-background">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <p className="text-sm">{label}</p>
      </div>
    </div>
  );
}

export function AccessRevoked() {
  const { logout } = useAuth();
  return (
    <div className="min-h-screen grid place-items-center bg-background px-4">
      <div className="surface max-w-md w-full p-8 text-center">
        <span className="w-12 h-12 rounded-2xl bg-muted text-muted-foreground grid place-items-center mx-auto">
          <ShieldOff className="w-6 h-6" />
        </span>
        <h1 className="mt-5 font-heading font-extrabold text-xl">Acesso não liberado</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Seu usuário não possui um perfil ativo nesta empresa. Peça ao administrador para liberar o acesso.
        </p>
        <button
          onClick={() => logout(true)}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <LogOut className="w-4 h-4" /> Sair da conta
        </button>
      </div>
    </div>
  );
}

export function TrialExpiredNotice({ canManage = false }) {
  const { logout } = useAuth();
  return (
    <div className="min-h-screen grid place-items-center bg-background px-4">
      <div className="surface max-w-lg w-full p-8 text-center">
        <span className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-700 grid place-items-center mx-auto">
          <Clock3 className="w-6 h-6" />
        </span>
        <h1 className="mt-5 font-heading font-extrabold text-xl">Seu período de teste terminou</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Para continuar usando os recursos do OS PRO, consulte os planos e envie uma solicitação de contratação. Seus dados continuam salvos.
        </p>
        {canManage ? (
          <Link to="/assinatura" className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
            Ver planos e solicitar contratação
          </Link>
        ) : (
          <p className="mt-5 text-xs text-muted-foreground">Peça ao administrador da empresa para consultar os planos e solicitar a contratação.</p>
        )}
        <button onClick={() => logout(true)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <LogOut className="w-4 h-4" /> Sair da conta
        </button>
      </div>
    </div>
  );
}

export default function RequireCompany({ children, allowExpired = false }) {
  const { loading, company, account, membership, accessRevoked, isPlatformAdmin } = useTenant();

  if (loading) return <FullScreenLoading />;
  if (isPlatformAdmin && (accessRevoked || !company || account?.status === "suspended")) {
    return <Navigate to="/plataforma" replace />;
  }
  if (accessRevoked) return <AccessRevoked />;
  if (!company) return <Navigate to="/onboarding" replace />;
  if (account?.status === "suspended") return <SuspendedNotice company={company} />;
  const trialEnd = account?.trial_ends_at_timestamp?.toDate?.()
    || (account?.trial_ends_at ? new Date(account.trial_ends_at) : null);
  const trialExpired = account?.status === "trial"
    && trialEnd instanceof Date
    && !Number.isNaN(trialEnd.getTime())
    && trialEnd.getTime() <= Date.now();
  if (trialExpired && !allowExpired) return <TrialExpiredNotice canManage={membership?.role === "admin"} />;
  if (!membership) return <AccessRevoked />;

  return children;
}
