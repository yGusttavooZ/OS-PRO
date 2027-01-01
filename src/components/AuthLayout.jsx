import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, ShieldCheck, Sparkles } from "lucide-react";
import BrandMark from "@/components/BrandMark";

const BENEFITS = [
  "Ordens de serviço numeradas",
  "Orçamentos com conversão em OS",
  "Documentos em PDF com sua marca",
  "Financeiro com receitas e despesas",
];

const METRICS = [
  { value: "OS", label: "numeradas" },
  { value: "PDF", label: "com sua marca" },
  { value: "14 dias", label: "de teste grátis" },
];

const PREVIEW_ROWS = [
  { label: "Em execução", value: 8, width: "72%" },
  { label: "Aguardando peça", value: 4, width: "42%" },
  { label: "Entregues", value: 12, width: "92%" },
];

export default function AuthLayout({
  icon: Icon,
  title,
  subtitle,
  footer,
  children,
  panelTitle = "Gestão completa da sua assistência técnica",
  panelSubtitle = "Ordens de serviço, orçamentos, clientes e financeiro em um só lugar — com os dados da sua empresa totalmente isolados.",
  compact = false,
  cardTitle,
  loginMode = false,
  showBackToSite = false,
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        <aside className="auth-panel relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
          <div className="auth-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className="animate-float pointer-events-none absolute -right-24 top-24 h-[22rem] w-[22rem] rounded-full bg-[hsl(152_70%_45%_/_0.14)] blur-[110px]"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute -bottom-28 -left-24 h-[20rem] w-[20rem] rounded-full bg-white/[0.06] blur-[110px]" aria-hidden="true" />

          <div className="relative flex items-center gap-3">
            <BrandMark className="h-12 w-12 shrink-0 text-white" />
            <div className="leading-tight">
              <p className="font-heading text-[17px] font-extrabold tracking-[-0.02em]">OS PRO</p>
              <p className="text-[9.5px] uppercase tracking-[0.3em] text-white/40">Gestão de ordem de serviço</p>
            </div>
          </div>

          <div className="relative max-w-lg animate-rise">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75 ring-1 ring-white/[0.14] backdrop-blur">
              <Sparkles className="h-3 w-3" /> Plataforma completa
            </span>
            <h2 className="mt-6 font-heading text-[34px] font-extrabold leading-[1.06] tracking-[-0.03em] xl:text-[42px]">
              {panelTitle}
            </h2>
            <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-white/60">{panelSubtitle}</p>

            <ul className="mt-8 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {BENEFITS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-white/80">
                  <span className="mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[hsl(152_68%_50%_/_0.18)] text-[hsl(152_72%_72%)] ring-1 ring-white/10">
                    <Check className="h-[10px] w-[10px]" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-9 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/[0.09] backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/45">Exemplo de acompanhamento</p>
                <span className="text-[10px] font-semibold text-white/45">PRÉVIA ILUSTRATIVA</span>
              </div>
              <div className="mt-4 space-y-3">
                {PREVIEW_ROWS.map((row) => (
                  <div key={row.label}>
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="text-white/60">{row.label}</span>
                      <span className="font-semibold tabular-nums text-white/85">{row.value}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[hsl(152_72%_50%)] to-[hsl(174_72%_56%)]"
                        style={{ width: row.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-3 gap-3">
              {METRICS.map((metric) => (
                <div key={metric.label} className="rounded-2xl bg-white/[0.05] px-3.5 py-3 ring-1 ring-white/[0.09] backdrop-blur-sm">
                  <p className="font-heading text-[15px] font-extrabold tracking-[-0.02em] text-white">{metric.value}</p>
                  <p className="mt-0.5 text-[10.5px] text-white/45">{metric.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 flex items-center gap-2 text-[11px] text-white/40">
              <ShieldCheck className="h-3.5 w-3.5" /> Seus dados ficam visíveis apenas para a sua equipe
            </p>
          </div>
        </aside>

        <main className={`relative flex items-center justify-center px-5 sm:px-8 ${loginMode ? "bg-[#f2f7f4] py-10 lg:px-12" : ""} ${compact ? "py-4 lg:py-3" : "py-10"}`}>
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-28 right-0 h-80 w-80 rounded-full bg-primary/[0.08] blur-[110px]" />
            <div className="absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-chart-3/[0.09] blur-[110px]" />
          </div>

          {showBackToSite && (
            <Link
              to="/"
              className="absolute left-5 top-5 z-10 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-white/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:left-8"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao site
            </Link>
          )}

          <div className={`relative w-full ${loginMode ? "max-w-[470px]" : "max-w-[430px]"} animate-rise ${compact ? "max-lg:py-2" : ""}`}>
            <div className={`${compact ? "mb-5" : "mb-8"} flex items-center justify-center gap-3 lg:hidden`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#cfe5d7] bg-white shadow-[0_6px_18px_-10px_rgba(22,101,52,0.45)]">
                <BrandMark className="h-9 w-9" />
              </span>
              <span className="text-left leading-none">
                <span className="block font-heading text-[20px] font-extrabold tracking-[-0.035em] text-[#123b2a]">OS PRO</span>
                <span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.19em] text-[#54816a]">Gestão de assistência</span>
              </span>
            </div>

            {(title || subtitle) && <div className={`${compact ? "mb-4 lg:mb-5" : "mb-7"} text-center`}>
              <span className={`${compact ? "mb-3 h-12 w-12 rounded-2xl" : "mb-5 h-14 w-14 rounded-2xl"} inline-grid place-items-center border border-primary/15 bg-gradient-to-br from-accent to-card text-primary shadow-[0_10px_30px_-18px_hsl(var(--primary)/0.6)]`}>
                <Icon className={compact ? "h-[22px] w-[22px]" : "h-[25px] w-[25px]"} aria-hidden="true" />
              </span>
              <h1 className="font-heading text-[27px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[31px]">
                {title}
              </h1>
              {subtitle && <p className="mx-auto mt-2 max-w-[330px] text-[13.5px] leading-relaxed text-muted-foreground">{subtitle}</p>}
            </div>}

            <div className={`auth-card relative overflow-hidden ${loginMode ? "rounded-[30px] border border-[#d8e8de] bg-white p-7 shadow-[0_28px_80px_-34px_rgba(22,101,52,0.32)] sm:p-10" : "rounded-[26px] border border-border/70 bg-card"} ${compact ? "p-5 sm:p-6 lg:p-6" : ""} ${!compact && !loginMode ? "p-6 sm:p-8" : ""}`}>
              <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" aria-hidden="true" />
              {cardTitle && <h1 className="mb-5 text-center font-heading text-[27px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[30px]">{cardTitle}</h1>}
              {children}
            </div>

            {footer && <p className={`${compact ? "mt-4" : "mt-6"} text-center text-[13px] text-muted-foreground`}>{footer}</p>}
          </div>
        </main>
      </div>
    </div>
  );
}
