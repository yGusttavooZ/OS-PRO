import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { loginWithEmail, loginWithGoogle } from "@/lib/authFirebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Mail,
  Lock,
  LockKeyhole,
  Loader2,
  ShieldCheck,
  Eye,
  EyeOff,
  TriangleAlert,
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { safeReturnTo } from "@/lib/authReturnTo";
import { friendlyAuthError } from "@/lib/authErrors";

const INPUT_CLASS =
  "h-[52px] rounded-2xl border-border/80 bg-muted/30 pl-11 pr-11 text-[14px] shadow-[inset_0_1px_2px_rgba(18,59,42,0.05)] transition-all duration-200 hover:border-primary/30 hover:bg-muted/50 focus-visible:border-primary/50 focus-visible:bg-card focus-visible:shadow-[0_0_0_4px_hsl(var(--primary)/0.12)] focus-visible:ring-0";

// Só o e-mail é lembrado (nunca a senha), para o retorno ser um toque só.
const LAST_EMAIL_KEY = "ospro:last-email";

function initialEmail() {
  const fromUrl = new URLSearchParams(window.location.search).get("email")?.trim();
  if (fromUrl) return fromUrl;
  try {
    return window.localStorage.getItem(LAST_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

function rememberEmail(email) {
  try {
    if (email) window.localStorage.setItem(LAST_EMAIL_KEY, email);
  } catch {
    // localStorage indisponível (modo privado etc.): login segue normal.
  }
}

export default function Login() {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState("");
  // "email" | "google" | null — um caminho por vez, sem clique duplo.
  const [pending, setPending] = useState(null);
  const errorRef = useRef(null);
  const returnTo = safeReturnTo();
  const busy = pending !== null;

  const showError = (message) => {
    setError(message);
    // Leva o foco (e o leitor de tela) até o erro.
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setPending("email");
    try {
      await loginWithEmail(email.trim(), password);
      rememberEmail(email.trim());
      window.location.assign(returnTo);
    } catch (err) {
      showError(friendlyAuthError(err));
      setPending(null);
    }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setError("");
    setPending("google");
    try {
      await loginWithGoogle();
      window.location.assign(returnTo);
    } catch (err) {
      showError(friendlyAuthError(err, "Não foi possível entrar com o Google. Tente de novo."));
      setPending(null);
    }
  };

  const checkCapsLock = (e) => {
    if (typeof e.getModifierState === "function") {
      setCapsLock(e.getModifierState("CapsLock"));
    }
  };

  return (
    <AuthLayout
      cardTitle={undefined}
      loginMode
      showBackToSite
      panelTitle="Bem-vindo de volta ao seu painel"
      panelSubtitle="Retome suas ordens de serviço, orçamentos e lançamentos financeiros exatamente de onde parou."
      footer={
        <span>
          Ainda não tem conta?{" "}
          <Link
            to={"/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "")}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Cadastrar minha empresa
          </Link>
        </span>
      }
    >
      <div className="mb-6">
        <div className="flex items-center gap-3.5">
          <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[18px] border border-primary/15 bg-gradient-to-br from-primary/15 via-primary/[0.08] to-chart-3/10 text-primary shadow-inner shadow-primary/10">
            <LockKeyhole className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <div className="mb-1 inline-flex items-center rounded-full bg-[#e9f5ed] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.17em] text-[#23764a]">
              Acesso à plataforma
            </div>
            <h1 className="font-heading text-[27px] font-extrabold tracking-[-0.035em] text-foreground sm:text-[31px]">
              Acesse sua conta
            </h1>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Acesse sua conta para continuar.
            </p>
          </div>
        </div>
        <div className="mt-5 h-px bg-gradient-to-r from-primary/25 via-border to-transparent" />
      </div>

      {error && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          aria-live="assertive"
          className="mb-4 rounded-xl border border-destructive/20 bg-destructive/[0.07] px-3.5 py-2.5 text-[12.5px] font-medium text-destructive outline-none focus-visible:ring-2 focus-visible:ring-destructive/30"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" aria-busy={busy}>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-[12.5px] font-semibold text-foreground/80">
            E-mail
          </Label>
          <div className="relative">
            <Mail
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus={!email}
              placeholder="voce@empresa.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
              disabled={busy}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-[12.5px] font-semibold text-foreground/80">
              Senha
            </Label>
            <Link
              to="/forgot-password"
              className="text-[11.5px] font-medium text-primary underline-offset-4 hover:underline"
            >
              Esqueci minha senha
            </Link>
          </div>
          <div className="relative">
            <Lock
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              autoFocus={Boolean(email)}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={checkCapsLock}
              onKeyUp={checkCapsLock}
              onBlur={() => setCapsLock(false)}
              aria-describedby={capsLock ? "caps-lock-warning" : undefined}
              className={INPUT_CLASS}
              disabled={busy}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {capsLock && (
            <p
              id="caps-lock-warning"
              role="status"
              className="flex items-center gap-1.5 text-[11.5px] font-medium text-amber-600"
            >
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Caps Lock está ligado — a senha diferencia maiúsculas de minúsculas.
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="cta-gradient h-[52px] w-full rounded-2xl text-[14px] font-semibold text-white shadow-[0_16px_32px_-14px_hsl(var(--primary)/0.65)] transition-all duration-200 hover:-translate-y-px hover:brightness-110 hover:shadow-[0_20px_38px_-14px_hsl(var(--primary)/0.7)] active:translate-y-0 active:scale-[0.99] disabled:translate-y-0"
          disabled={busy}
        >
          {pending === "email" ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Entrando...
            </>
          ) : (
            "Entrar"
          )}
        </Button>
      </form>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-card px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            ou
          </span>
        </div>
      </div>

      <Button
        variant="outline"
        className="h-[52px] w-full rounded-2xl border-border/80 bg-card text-[14px] font-semibold shadow-[0_6px_18px_-10px_rgba(18,59,42,0.35)] transition-all duration-200 hover:-translate-y-px hover:border-primary/30 hover:bg-muted/40 hover:shadow-[0_12px_24px_-12px_rgba(18,59,42,0.4)] active:translate-y-0"
        onClick={handleGoogle}
        disabled={busy}
      >
        {pending === "google" ? (
          <>
            <Loader2 className="mr-2.5 h-4 w-4 animate-spin" aria-hidden="true" />
            Abrindo o Google...
          </>
        ) : (
          <>
            <GoogleIcon className="mr-2.5 h-[18px] w-[18px]" /> Continuar com Google
          </>
        )}
      </Button>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        Ambiente seguro · dados isolados por empresa
      </p>
    </AuthLayout>
  );
}
