import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Check,
  ClipboardList,
  FileText,
  MonitorSmartphone,
  PackageCheck,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import BrandMark from "@/components/BrandMark";
import StatusBadge from "@/components/StatusBadge";

const PAINS = [
  {
    title: "OS no papel ou no bloco de notas",
    text: "Cliente liga perguntando do aparelho e ninguém sabe em que pé está o serviço.",
  },
  {
    title: "Orçamento que some no WhatsApp",
    text: "Você passa o preço, o cliente aprova dias depois e o combinado se perde na conversa.",
  },
  {
    title: "Financeiro no escuro",
    text: "Entra peça, sai serviço, e no fim do mês não dá pra saber se a assistência deu lucro.",
  },
];

const FEATURES = [
  {
    icon: ClipboardList,
    title: "Ordens de serviço numeradas",
    text: "Cada OS ganha número automático (OS-0001, OS-0002...), status, técnico responsável, garantia e histórico completo.",
  },
  {
    icon: Receipt,
    title: "Orçamentos que viram OS",
    text: "Monte o orçamento com serviços e peças, e quando o cliente aprovar, converta em ordem de serviço com um clique.",
  },
  {
    icon: FileText,
    title: "PDF com a sua marca",
    text: "Documento da OS pronto para imprimir ou enviar, com a logo e os dados da sua empresa.",
  },
  {
    icon: MonitorSmartphone,
    title: "Clientes e equipamentos",
    text: "Cadastro de clientes e dos aparelhos deles, com marca, modelo e número de série sempre à mão.",
  },
  {
    icon: Wallet,
    title: "Financeiro simples",
    text: "Receitas e despesas lançadas por período, com saldo e gráfico dos últimos meses para você enxergar o caixa.",
  },
  {
    icon: Users,
    title: "Equipe com papéis",
    text: "Admin, atendente e técnico, cada um vendo só o que precisa. Os dados da sua empresa ficam isolados das outras.",
  },
];

const STEPS = [
  {
    title: "Cadastre sua empresa",
    text: "Crie a conta e comece o teste de 14 dias grátis, sem cartão de crédito.",
  },
  {
    title: "Crie a primeira OS",
    text: "Registre cliente, equipamento e o serviço. O número da OS é gerado automaticamente.",
  },
  {
    title: "Acompanhe até a entrega",
    text: "Atualize o status, lance os valores no financeiro e entregue com o documento da sua marca.",
  },
];

const PLANS = [
  {
    name: "Essencial",
    price: "39,90",
    users: "2 usuários",
    orders: "50 OS/mês",
    highlight: false,
  },
  {
    name: "Profissional",
    price: "69,90",
    users: "5 usuários",
    orders: "200 OS/mês",
    highlight: true,
  },
  {
    name: "Premium",
    price: "99,90",
    users: "20 usuários",
    orders: "1.000 OS/mês",
    highlight: false,
  },
];

const FAQ = [
  {
    question: "Preciso de cartão para testar?",
    answer:
      "Não. O teste de 14 dias é gratuito e sem cartão: você cadastra a empresa e já começa a criar ordens de serviço, com até 3 usuários e 100 OS no período.",
  },
  {
    question: "Como pago depois do teste?",
    answer:
      "Ao fim do teste, você solicita o plano dentro do sistema e a ativação é feita pela nossa equipe após a confirmação do pagamento. Sem surpresa e sem cobrança automática.",
  },
  {
    question: "Meus dados ficam separados dos de outras empresas?",
    answer:
      "Sim. Cada empresa enxerga apenas os próprios clientes, OS e financeiro. Dentro da equipe, cada papel (admin, atendente e técnico) acessa só o que faz sentido para a função.",
  },
  {
    question: "Funciona no celular?",
    answer:
      "Funciona no navegador do celular e do computador, sem instalar nada. Você pode criar e acompanhar OS de onde estiver.",
  },
  {
    question: "Serve para qual tipo de assistência?",
    answer:
      "Para assistências técnicas que trabalham com ordens de serviço e orçamentos — informática, celulares, eletrônicos e similares.",
  },
];

function Brand({ dark = false }) {
  return (
    <span className="flex items-center gap-3">
      <BrandMark className={`h-10 w-10 shrink-0 ${dark ? "text-white" : ""}`} />
      <span className="leading-tight">
        <span
          className={`block font-heading text-[17px] font-extrabold tracking-[-0.02em] ${
            dark ? "text-white" : "text-[#123b2a]"
          }`}
        >
          OS PRO
        </span>
        <span
          className={`block text-[9px] font-semibold uppercase tracking-[0.28em] ${
            dark ? "text-white/40" : "text-[#54816a]"
          }`}
        >
          Gestão de ordem de serviço
        </span>
      </span>
    </span>
  );
}

function TrialButton({ className = "" }) {
  return (
    <Link
      to="/register"
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[hsl(161_72%_21%)] via-[hsl(152_68%_32%)] to-[hsl(152_72%_42%)] px-7 text-[15px] font-bold text-white shadow-[0_18px_40px_-16px_hsl(152_68%_32%/0.7)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[hsl(152_72%_50%/0.45)] ${className}`}
    >
      Testar 14 dias grátis
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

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

/**
 * Prévia ilustrativa do painel, desenhada em JSX (sem imagem externa).
 * Decorativa: quem usa leitor de tela recebe a descrição em sr-only.
 */
function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <p className="sr-only">
        Prévia ilustrativa do painel do OS PRO: cartões com OS emitidas, em execução e
        entregues, lista de ordens de serviço recentes com status e gráfico de faturamento
        dos últimos meses.
      </p>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-[48px] bg-[hsl(152_72%_45%_/_0.22)] blur-[70px]"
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
          <span className="ml-auto hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8fb09d] sm:block">
            Prévia ilustrativa
          </span>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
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
              <div key={stat.label} className="rounded-2xl border border-[#e0ede4] bg-white p-3.5">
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
            <ul className="mt-2 divide-y divide-[#eef5f0]">
              {PREVIEW_ORDERS.map((order) => (
                <li key={order.code} className="flex items-center justify-between gap-3 py-2.5">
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
            <div className="mt-3 flex h-16 items-end gap-2">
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

      <div
        aria-hidden="true"
        className="animate-float absolute -left-3 bottom-20 hidden items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-3 text-[#123b2a] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/40 backdrop-blur md:flex lg:-left-12"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e7f4ec] text-[#166534]">
          <PackageCheck className="h-[18px] w-[18px]" />
        </span>
        <span className="leading-tight">
          <span className="block font-heading text-[13px] font-extrabold">OS-0042</span>
          <span className="block text-[11.5px] text-[#54816a]">Aguardando retirada</span>
        </span>
      </div>

      <div
        aria-hidden="true"
        className="animate-float absolute -right-2 top-14 hidden items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-3 text-[#123b2a] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/40 backdrop-blur [animation-delay:1.6s] md:flex lg:-right-8"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e7f4ec] text-[#166534]">
          <Receipt className="h-[18px] w-[18px]" />
        </span>
        <span className="leading-tight">
          <span className="block font-heading text-[13px] font-extrabold">Orçamento aprovado</span>
          <span className="block text-[11.5px] text-[#54816a]">Virou OS com um clique</span>
        </span>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#f2f7f4] text-[#123b2a]">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold"
      >
        Pular para o conteúdo
      </a>

      <header className="auth-panel relative overflow-hidden text-white">
        <div className="auth-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-16 h-[22rem] w-[22rem] rounded-full bg-[hsl(152_70%_45%_/_0.16)] blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-32 bottom-0 h-[18rem] w-[18rem] rounded-full bg-[hsl(174_72%_40%_/_0.14)] blur-[110px]"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-6 sm:px-8 lg:pb-20">
          <nav className="flex items-center justify-between gap-4" aria-label="Principal">
            <Brand dark />
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-bold text-white/85 ring-1 ring-white/20 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
              >
                Entrar
              </Link>
              <Link
                to="/register"
                className="hidden min-h-[44px] items-center rounded-full bg-white px-5 text-sm font-bold text-[#123b2a] transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:inline-flex"
              >
                Testar grátis
              </Link>
            </div>
          </nav>

          <div
            id="conteudo"
            className="mt-12 grid items-center gap-12 text-center lg:mt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:text-left xl:gap-14"
          >
            <div className="mx-auto max-w-3xl lg:mx-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 ring-1 ring-white/[0.14]">
              <Sparkles className="h-3 w-3" aria-hidden="true" /> Para assistências técnicas
            </span>
            <h1 className="mt-6 font-heading text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[46px] lg:text-[50px]">
              Sua assistência organizada, da entrada do aparelho à entrega
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-white/70 sm:text-[18px] lg:mx-0">
              Ordens de serviço numeradas, orçamentos que viram OS, PDF com a sua marca e o
              financeiro sob controle — sem papel, sem planilha e sem perder o combinado com o
              cliente.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <TrialButton className="w-full sm:w-auto" />
              <Link
                to="#planos"
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-7 text-[15px] font-bold text-white ring-1 ring-white/25 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
              >
                Ver planos
              </Link>
            </div>
            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] text-white/60 lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" /> 14 dias grátis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Sem cartão de crédito
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Dados isolados por empresa
              </span>
            </p>
            </div>

            <ProductPreview />
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:py-20" aria-labelledby="dores">
          <h2 id="dores" className="text-center font-heading text-[28px] font-extrabold tracking-[-0.02em] sm:text-[34px]">
            Se isso acontece na sua assistência, o OS PRO resolve
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PAINS.map((pain) => (
              <article
                key={pain.title}
                className="rounded-3xl border border-[#d8e8de] bg-white p-6 shadow-[0_18px_45px_-30px_rgba(22,101,52,0.35)]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#e7f4ec] text-[#166534]">
                  <Wrench className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-heading text-[18px] font-bold">{pain.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#3f5f4f]">{pain.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-white py-14 lg:py-20" aria-labelledby="funcionalidades">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <h2 id="funcionalidades" className="text-center font-heading text-[28px] font-extrabold tracking-[-0.02em] sm:text-[34px]">
              Tudo o que a sua operação precisa
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-[15.5px] leading-relaxed text-[#3f5f4f]">
              Um sistema só para o balcão, a bancada e o caixa — pensado para quem vive de
              consertar e entregar no prazo.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <article key={feature.title} className="rounded-3xl border border-[#e0ede4] bg-[#f7fbf8] p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#166534] text-white">
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-heading text-[18px] font-bold">{feature.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-[#3f5f4f]">{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:py-20" aria-labelledby="como-funciona">
          <h2 id="como-funciona" className="text-center font-heading text-[28px] font-extrabold tracking-[-0.02em] sm:text-[34px]">
            Comece em minutos
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-3xl border border-[#d8e8de] bg-white p-6">
                <span className="font-heading text-[34px] font-extrabold leading-none text-[#22a06b]">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-heading text-[18px] font-bold">{step.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#3f5f4f]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="planos" className="bg-white py-14 lg:py-20" aria-labelledby="planos-titulo">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <h2 id="planos-titulo" className="text-center font-heading text-[28px] font-extrabold tracking-[-0.02em] sm:text-[34px]">
              Planos para cada tamanho de assistência
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-[15.5px] leading-relaxed text-[#3f5f4f]">
              Todos começam com <strong>14 dias grátis</strong> (3 usuários e 100 OS), sem cartão.
              Depois, escolha o plano pelo tamanho da sua equipe e do seu volume.
            </p>
            <div className="mt-10 grid items-stretch gap-4 md:grid-cols-3">
              {PLANS.map((plan) => (
                <article
                  key={plan.name}
                  className={`flex flex-col rounded-3xl p-7 ${
                    plan.highlight
                      ? "auth-panel text-white shadow-[0_30px_70px_-35px_rgba(22,101,52,0.8)]"
                      : "border border-[#d8e8de] bg-[#f7fbf8]"
                  }`}
                >
                  {plan.highlight && (
                    <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/[0.1] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200 ring-1 ring-white/15">
                      <BarChart3 className="h-3 w-3" aria-hidden="true" /> Mais escolhido
                    </span>
                  )}
                  <h3 className="font-heading text-[20px] font-extrabold">{plan.name}</h3>
                  <p className="mt-4">
                    <span className={`text-sm font-semibold ${plan.highlight ? "text-white/60" : "text-[#54816a]"}`}>R$</span>{" "}
                    <span className="font-heading text-[42px] font-extrabold leading-none tracking-[-0.03em]">
                      {plan.price}
                    </span>
                    <span className={`text-sm font-semibold ${plan.highlight ? "text-white/60" : "text-[#54816a]"}`}>/mês</span>
                  </p>
                  <ul className={`mt-6 space-y-2.5 text-[14.5px] ${plan.highlight ? "text-white/85" : "text-[#3f5f4f]"}`}>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[#22a06b]" aria-hidden="true" /> {plan.users}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[#22a06b]" aria-hidden="true" /> {plan.orders}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[#22a06b]" aria-hidden="true" /> OS, orçamentos e financeiro
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-[#22a06b]" aria-hidden="true" /> PDF com a sua marca
                    </li>
                  </ul>
                  <Link
                    to="/register"
                    className={`mt-8 inline-flex min-h-[50px] items-center justify-center rounded-full px-6 text-[15px] font-bold transition focus-visible:outline-none focus-visible:ring-4 ${
                      plan.highlight
                        ? "bg-white text-[#123b2a] hover:bg-emerald-50 focus-visible:ring-white/40"
                        : "bg-[#166534] text-white hover:bg-[#14532d] focus-visible:ring-[#22a06b]/40"
                    }`}
                  >
                    Começar teste grátis
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 lg:py-20" aria-labelledby="faq">
          <h2 id="faq" className="text-center font-heading text-[28px] font-extrabold tracking-[-0.02em] sm:text-[34px]">
            Perguntas frequentes
          </h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((item) => (
              <details key={item.question} className="group rounded-3xl border border-[#d8e8de] bg-white px-6 py-5">
                <summary className="cursor-pointer list-none font-heading text-[16.5px] font-bold marker:hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#22a06b]/30 [&::-webkit-details-marker]:hidden">
                  {item.question}
                </summary>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[#3f5f4f]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 lg:pb-24" aria-labelledby="cta-final">
          <div className="auth-panel relative overflow-hidden rounded-[32px] px-6 py-14 text-center text-white sm:px-10">
            <div className="auth-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl">
              <h2 id="cta-final" className="font-heading text-[30px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[38px]">
                Pronto para organizar a sua assistência?
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-white/70">
                Cadastre sua empresa e crie a primeira ordem de serviço hoje. São 14 dias grátis,
                sem cartão e sem compromisso.
              </p>
              <TrialButton className="mt-8 w-full sm:w-auto" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d8e8de] bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-5 px-5 py-8 text-center sm:px-8 md:flex-row md:text-left">
          <Brand />
          <p className="text-[13px] text-[#54816a]">
            OS PRO — gestão de ordens de serviço para assistências técnicas.
          </p>
          <nav className="flex items-center gap-5 text-sm font-bold" aria-label="Rodapé">
            <Link to="/login" className="rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#22a06b]/30">
              Entrar
            </Link>
            <Link to="/register" className="rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#22a06b]/30">
              Testar grátis
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
