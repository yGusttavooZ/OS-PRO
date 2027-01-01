import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  ClipboardList,
  FileDown,
  ShieldCheck,
  Sparkles,
  Wallet,
  Wrench,
} from "lucide-react";
import BrandMark from "@/components/BrandMark";

const BENEFITS = [
  { icon: ClipboardList, label: "Ordens de serviço numeradas" },
  { icon: ArrowRightLeft, label: "Orçamentos com conversão em OS" },
  { icon: FileDown, label: "Documentos em PDF com sua marca" },
  { icon: Wallet, label: "Financeiro com receitas e despesas" },
];

// Quadros da prévia ilustrativa: os números respiram como um painel em uso,
// sem prometer dado real (o selo "prévia ilustrativa" continua visível).
const PREVIEW_FRAMES = [
  [
    { label: "Em execução", value: 8, width: "72%" },
    { label: "Aguardando peça", value: 4, width: "42%" },
    { label: "Entregues", value: 12, width: "92%" },
  ],
  [
    { label: "Em execução", value: 7, width: "64%" },
    { label: "Aguardando peça", value: 4, width: "42%" },
    { label: "Entregues", value: 13, width: "96%" },
  ],
  [
    { label: "Em execução", value: 9, width: "78%" },
    { label: "Aguardando peça", value: 3, width: "34%" },
    { label: "Entregues", value: 13, width: "96%" },
  ],
];

const PREVIEW_ACTIVITY = [
  "OS entregue e PDF gerado com a sua marca",
  "Orçamento aprovado e convertido em OS",
  "Receita lançada no financeiro",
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
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = window.setInterval(
      () => setFrame((current) => (current + 1) % PREVIEW_FRAMES.length),
      3200,
    );
    return () => window.clearInterval(id);
  }, []);

  const previewRows = PREVIEW_FRAMES[frame];

  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[1.08fr_1fr]">
        {/* ---------- Painel esquerdo (desktop) ---------- */}
        <aside className="auth-panel relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
          <div className="auth-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="auth-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
          {/* Profundidade: brilhos em camadas + anel decorativo */}
          <div
            className="animate-float pointer-events-none absolute -right-24 top-16 h-[24rem] w-[24rem] rounded-full bg-[hsl(152_72%_46%_/_0.20)] blur-[110px]"
            aria-hidden="true"
          />
          <div
            className="animate-float-reverse pointer-events-none absolute -bottom-32 -left-24 h-[22rem] w-[22rem] rounded-full bg-[hsl(174_72%_40%_/_0.16)] blur-[110px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-40 top-1/3 h-[26rem] w-[26rem] rounded-full border border-white/[0.07]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-28 top-1/3 mt-12 h-[20rem] w-[20rem] rounded-full border border-white/[0.05]"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex w-full max-w-[42rem] items-center gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/[0.07] ring-1 ring-white/[0.14] backdrop-blur">
              <BrandMark className="h-8 w-8 text-white" />
            </span>
            <div className="leading-tight">
              <p className="font-heading text-[18px] font-extrabold tracking-[-0.02em]">OS PRO</p>
              <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.3em] text-white/45">
                Gestão de ordem de serviço
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[42rem] animate-rise">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 ring-1 ring-white/[0.16] backdrop-blur">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[hsl(152_72%_72%)] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[hsl(152_72%_72%)]" />
              </span>
              <Sparkles className="h-3 w-3 text-[hsl(152_72%_72%)]" aria-hidden="true" /> Plataforma
              completa
            </span>
            <h2 className="mt-7 font-heading text-[38px] font-extrabold leading-[1.04] tracking-[-0.035em] xl:text-[48px]">
              {panelTitle}
            </h2>
            <span
              className="auth-accent-bar mt-6 block h-1 w-16 rounded-full bg-gradient-to-r from-[hsl(152_72%_56%)] to-[hsl(174_72%_58%)]"
              aria-hidden="true"
            />
            <p className="mt-5 max-w-lg text-[14.5px] leading-relaxed text-white/65">
              {panelSubtitle}
            </p>

            <ul className="mt-9 grid gap-2.5 sm:grid-cols-2">
              {BENEFITS.map(({ icon: BenefitIcon, label }) => (
                <li
                  key={label}
                  className="group flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-3 text-[12.5px] leading-snug text-white/85 ring-1 ring-white/[0.07] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/[0.08] hover:ring-white/[0.16]"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[hsl(152_68%_50%_/_0.16)] text-[hsl(152_72%_74%)] ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-110">
                    <BenefitIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>

            {/* Mini prévia do painel, como no hero da página de vendas */}
            <div className="relative mt-10">
              <div
                className="pointer-events-none absolute -inset-6 rounded-[32px] bg-[hsl(152_72%_46%_/_0.14)] blur-2xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-2xl bg-white/[0.06] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.12] backdrop-blur-md">
                <div className="flex items-center gap-2 border-b border-white/[0.08] bg-white/[0.04] px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[hsl(152_72%_56%_/_0.7)]" aria-hidden="true" />
                  <p className="ml-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">
                    Exemplo de acompanhamento
                  </p>
                  <span className="ml-auto text-[9.5px] font-semibold tracking-[0.12em] text-white/40">
                    PRÉVIA ILUSTRATIVA
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  {previewRows.map((row, index) => (
                    <div
                      key={row.label}
                      className={`rounded-lg px-2.5 py-2 transition-colors duration-700 ${
                        index === frame ? "bg-white/[0.06]" : "bg-transparent"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5 text-white/65">
                          <span
                            className={`h-1.5 w-1.5 rounded-full transition-colors duration-700 ${
                              index === frame ? "bg-[hsl(152_72%_64%)]" : "bg-white/25"
                            }`}
                            aria-hidden="true"
                          />
                          {row.label}
                        </span>
                        <span className="font-semibold tabular-nums text-white/90">{row.value}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.09]">
                        <div
                          className="auth-bar h-full rounded-full bg-gradient-to-r from-[hsl(152_72%_50%)] to-[hsl(174_72%_58%)] transition-[width] duration-1000 ease-out"
                          style={{ width: row.width }}
                        />
                      </div>
                    </div>
                  ))}
                  <p
                    key={frame}
                    className="auth-activity flex items-center gap-2 px-2.5 pt-1.5 text-[11px] text-white/55"
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-[hsl(152_72%_68%)]"
                      aria-hidden="true"
                    />
                    {PREVIEW_ACTIVITY[frame]}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative mx-auto mt-12 flex w-full max-w-[42rem] items-center gap-2 text-[11px] text-white/45">
            <ShieldCheck className="h-3.5 w-3.5 text-[hsl(152_72%_72%)]" aria-hidden="true" /> Seus
            dados ficam visíveis apenas para a sua equipe
          </p>
        </aside>

        {/* ---------- Lado do formulário ---------- */}
        <main
          className={`relative flex items-center justify-center px-5 sm:px-8 ${
            loginMode ? "auth-form-bg py-12 lg:px-12" : ""
          } ${compact ? "py-4 lg:py-3" : "py-10"}`}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-28 right-0 h-80 w-80 rounded-full bg-primary/[0.10] blur-[110px]" />
            <div className="absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-chart-3/[0.11] blur-[110px]" />
          </div>

          {showBackToSite && (
            <Link
              to="/"
              className="absolute left-5 top-5 z-10 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-muted-foreground transition-all hover:-translate-x-0.5 hover:bg-white/80 hover:text-foreground hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:left-8"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao site
            </Link>
          )}

          <div
            className={`relative w-full ${loginMode ? "max-w-[480px]" : "max-w-[430px]"} animate-rise ${
              compact ? "max-lg:py-2" : ""
            }`}
          >
            {/* Marca no mobile (painel esquerdo some) */}
            <div className={`${compact ? "mb-5" : "mb-8"} flex flex-col items-center gap-3 lg:hidden`}>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] border border-[#cfe5d7] bg-white shadow-[0_14px_30px_-14px_rgba(22,101,52,0.5)]">
                <BrandMark className="h-10 w-10" />
              </span>
              <span className="text-center leading-none">
                <span className="block font-heading text-[22px] font-extrabold tracking-[-0.035em] text-[#123b2a]">
                  OS PRO
                </span>
                <span className="mt-1.5 flex items-center justify-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.19em] text-[#54816a]">
                  <Wrench className="h-3 w-3" aria-hidden="true" /> Gestão de assistência
                </span>
              </span>
            </div>

            {(title || subtitle) && (
              <div className={`${compact ? "mb-4 lg:mb-5" : "mb-7"} text-center`}>
                <span
                  className={`${
                    compact ? "mb-3 h-12 w-12 rounded-2xl" : "mb-5 h-14 w-14 rounded-2xl"
                  } inline-grid place-items-center border border-primary/15 bg-gradient-to-br from-accent to-card text-primary shadow-[0_10px_30px_-18px_hsl(var(--primary)/0.6)]`}
                >
                  <Icon className={compact ? "h-[22px] w-[22px]" : "h-[25px] w-[25px]"} aria-hidden="true" />
                </span>
                <h1 className="font-heading text-[27px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[31px]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mx-auto mt-2 max-w-[330px] text-[13.5px] leading-relaxed text-muted-foreground">
                    {subtitle}
                  </p>
                )}
              </div>
            )}

            <div
              className={`auth-card relative overflow-hidden ${
                loginMode
                  ? "rounded-[32px] border border-[#d3e6da] bg-white/95 p-7 shadow-[0_40px_90px_-36px_rgba(18,59,42,0.45),0_2px_6px_rgba(18,59,42,0.06)] ring-1 ring-white backdrop-blur sm:p-11"
                  : "rounded-[26px] border border-border/70 bg-card"
              } ${compact ? "p-5 sm:p-6 lg:p-6" : ""} ${!compact && !loginMode ? "p-6 sm:p-8" : ""}`}
            >
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-primary/60 to-transparent"
                aria-hidden="true"
              />
              {cardTitle && (
                <h1 className="mb-5 text-center font-heading text-[27px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[30px]">
                  {cardTitle}
                </h1>
              )}
              {children}
            </div>

            {footer && (
              <p className={`${compact ? "mt-4" : "mt-6"} text-center text-[13px] text-muted-foreground`}>
                {footer}
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
