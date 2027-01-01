import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, Check, Plus, ShieldCheck, Wrench } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import StatusBadge from "@/components/StatusBadge";

// Uma linha de prova, discreta — sem grade de benefícios competindo com a prévia.
const PROOF = ["OS numeradas", "PDF com a sua marca", "Financeiro completo"];

// Prévia ilustrativa no mesmo padrão do hero da página de vendas: um mini
// painel branco, limpo, como peça central única do painel esquerdo.
const PREVIEW_STATS = [
  { label: "OS emitidas", value: "18" },
  { label: "Em execução", value: "4" },
  { label: "Entregues", value: "11" },
];

const PREVIEW_ORDERS = [
  { code: "OS-0042", detail: "Notebook · troca de tela", status: "Aguardando retirada" },
  { code: "OS-0041", detail: "Celular · troca de bateria", status: "Em execução" },
  { code: "OS-0040", detail: "Impressora · manutenção", status: "Aguardando aprovação" },
];

const PREVIEW_BARS = [38, 56, 46, 72, 62, 88];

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
      () => setFrame((current) => (current + 1) % PREVIEW_ORDERS.length),
      3200,
    );
    return () => window.clearInterval(id);
  }, []);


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

          <div className="relative mx-auto flex w-full max-w-[38rem] items-center gap-3.5">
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

          <div className="relative mx-auto w-full max-w-[38rem] animate-rise">
            <h2 className="font-heading text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] xl:text-[52px]">
              {panelTitle}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
              {panelSubtitle}
            </p>
            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-white/75">
              {PROOF.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[hsl(152_72%_70%)]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            {/* Mini painel, como no hero da página de vendas — foco visual único */}
            <div className="relative mt-11">
              <p className="sr-only">
                Prévia ilustrativa do painel do OS PRO: cartões com OS emitidas, em execução e
                entregues, ordens recentes com status e gráfico de faturamento.
              </p>
              <div
                className="pointer-events-none absolute -inset-8 rounded-[48px] bg-[hsl(152_72%_45%_/_0.20)] blur-[70px]"
                aria-hidden="true"
              />
              <div
                aria-hidden="true"
                className="relative overflow-hidden rounded-[26px] bg-[#f7fbf8] text-left text-[#123b2a] shadow-[0_50px_110px_-40px_rgba(0,0,0,0.75)] ring-1 ring-white/25"
              >
                <div className="flex items-center gap-3 border-b border-[#e0ede4] bg-white px-5 py-3">
                  <span className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f0b4ac]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f3d9a4]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#a9dcbc]" />
                  </span>
                  <span className="rounded-full bg-[#eef5f0] px-3 py-1 text-[11px] font-semibold text-[#54816a]">
                    OS PRO · Painel
                  </span>
                  <span className="ml-auto text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8fb09d]">
                    Prévia ilustrativa
                  </span>
                </div>

                <div className="space-y-3.5 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#54816a]">
                        Sua empresa
                      </p>
                      <p className="font-heading text-[19px] font-extrabold tracking-[-0.02em]">
                        Visão geral da operação
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#166534] px-3 py-2 text-[12px] font-bold text-white">
                      <Plus className="h-3.5 w-3.5" /> Nova OS
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {PREVIEW_STATS.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-[#e0ede4] bg-white p-3.5"
                      >
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#54816a]">
                          {stat.label}
                        </p>
                        <p className="mt-1.5 font-heading text-[24px] font-extrabold leading-none tracking-[-0.03em]">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#e0ede4] bg-white p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#54816a]">
                      Ordens recentes
                    </p>
                    <ul className="mt-1.5 divide-y divide-[#eef5f0]">
                      {PREVIEW_ORDERS.map((order, index) => (
                        <li
                          key={order.code}
                          className={`-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors duration-700 ${
                            index === frame ? "bg-[#eef7f1]" : "bg-transparent"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block font-heading text-[13.5px] font-extrabold">
                              {order.code}
                            </span>
                            <span className="block truncate text-[12px] text-[#54816a]">
                              {order.detail}
                            </span>
                          </span>
                          <StatusBadge status={order.status} className="shrink-0" />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#e0ede4] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#54816a]">
                        Faturamento · últimos meses
                      </p>
                      <BarChart3 className="h-4 w-4 text-[#22a06b]" />
                    </div>
                    <div className="mt-3 flex h-12 items-end gap-2">
                      {PREVIEW_BARS.map((height, index) => (
                        <span
                          key={index}
                          style={{ height: `${height}%` }}
                          className={`flex-1 rounded-t-md ${
                            index === PREVIEW_BARS.length - 1
                              ? "bg-gradient-to-t from-[#166534] to-[#22a06b]"
                              : "bg-[#cfe7d8]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="relative mx-auto mt-12 flex w-full max-w-[38rem] items-center gap-2 text-[11px] text-white/45">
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
