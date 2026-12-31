import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Clock3, Wrench, PackageCheck, TrendingUp, TrendingDown, Wallet, Plus, Sparkles } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import FinanceChart from "@/components/dashboard/FinanceChart";
import StatusBreakdown from "@/components/dashboard/StatusBreakdown";
import RecentOrders from "@/components/dashboard/RecentOrders";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useTenant } from "@/lib/TenantContext";
import { ORDER_STATUSES, pagedPage } from "@/lib/tenant";
import LoadMoreNotice from "@/components/LoadMoreNotice";
import { brl, monthLabel, num, periodRange } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";

const PERIODS = [
  { value: "this_month", label: "Este mês" },
  { value: "last_month", label: "Mês anterior" },
  { value: "90d", label: "Últimos 90 dias" },
  { value: "year", label: "Este ano" },
];

const STATUS_COLORS = {
  "Aguardando aprovação": "bg-amber-500",
  "Aprovado": "bg-sky-500",
  "Aguardando equipamento": "bg-orange-500",
  "Em execução": "bg-indigo-500",
  "Aguardando peça": "bg-purple-500",
  "Concluído": "bg-emerald-500",
  "Aguardando retirada": "bg-teal-500",
  "Entregue": "bg-green-600",
  "Cancelado": "bg-slate-400",
};

export default function Dashboard() {
  const { user, company, account, role, can } = useTenant();
  const [period, setPeriod] = useState("this_month");
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [clients, setClients] = useState(0);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    if (!company?.id) return;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const orderQuery = { company_id: company.id };
        if (role === "technician") {
          orderQuery.technician_uid = user?.uid || "";
          orderQuery.doc_type = "ordem";
        }
        // Janelas com teto explícito (antes baixava tudo sem limite):
        // OS dos últimos 12 meses e lançamentos desde o início do ano
        // ou dos últimos 6 meses, o que for mais antigo. Se o teto for
        // atingido, a tela avisa que os números estão parciais.
        const ordersFrom = new Date();
        ordersFrom.setMonth(ordersFrom.getMonth() - 12);
        orderQuery.created_date = { $gte: ordersFrom.toISOString() };
        const txFrom = new Date(Math.min(
          new Date(new Date().getFullYear(), 0, 1).getTime(),
          new Date(new Date().setMonth(new Date().getMonth() - 5, 1)).getTime()
        ));
        const [orderPage, txPage, clientCount] = await Promise.all([
          pagedPage("ServiceOrder", orderQuery, { sort: "-created_date", limit: 1000 }),
          can.finance
            ? pagedPage("Transaction", {
              company_id: company.id,
              reference_date: { $gte: txFrom.toISOString().slice(0, 10) },
            }, { sort: "-reference_date", limit: 2000 })
            : Promise.resolve({ rows: [], hasMore: false }),
          can.viewClients
            ? base44.entities.Client.count({ company_id: company.id })
            : Promise.resolve(0),
        ]);
        if (!alive) return;
        setOrders(orderPage.rows);
        setTransactions(txPage.rows);
        setTruncated(orderPage.hasMore || txPage.hasMore);
        setClients(clientCount || 0);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [company?.id, role, user?.uid, can.finance, can.viewClients]);

  const { from, to } = periodRange(period);

  const periodDocuments = useMemo(
    () => orders.filter((order) => {
      const created = String(order.created_date || "");
      return created >= from && created <= to;
    }),
    [orders, from, to]
  );

  const periodOrders = useMemo(
    () => periodDocuments.filter((order) => order.doc_type === "ordem"),
    [periodDocuments]
  );

  const counts = useMemo(
    () => ({
      total: periodOrders.length,
      awaiting: periodDocuments.filter((o) => o.status === "Aguardando aprovação").length,
      running: periodOrders.filter((o) => ["Aprovado", "Aguardando equipamento", "Em execução", "Aguardando peça", "Aguardando retirada"].includes(o.status)).length,
      delivered: periodOrders.filter((o) => ["Concluído", "Entregue"].includes(o.status)).length,
    }),
    [periodDocuments, periodOrders]
  );

  const money = useMemo(() => {
    let revenue = 0;
    let expenses = 0;
    let pending = 0;
    for (const tx of transactions) {
      const ref = tx.reference_date || tx.paid_date || tx.created_date;
      const amount = Number(tx.amount) || 0;
      if (tx.type === "income" && tx.status === "received" && ref >= from && ref <= to) revenue += amount;
      if (tx.type === "expense" && tx.status === "paid" && ref >= from && ref <= to) expenses += amount;
      if (tx.type === "income" && tx.status === "pending" && ref >= from && ref <= to) pending += amount;
    }
    return { revenue, expenses, balance: revenue - expenses, pending };
  }, [transactions, from, to]);

  const chartData = useMemo(() => {
    const now = new Date();
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        month: monthLabel(date),
        receita: 0,
        despesa: 0,
      });
    }
    for (const tx of transactions) {
      const raw = tx.reference_date || tx.paid_date || tx.created_date;
      if (!raw) continue;
      const date = new Date(raw);
      const bucket = buckets.find((b) => b.key === `${date.getFullYear()}-${date.getMonth()}`);
      if (!bucket) continue;
      const amount = Number(tx.amount) || 0;
      if (tx.type === "income" && tx.status === "received") bucket.receita += amount;
      if (tx.type === "expense" && tx.status === "paid") bucket.despesa += amount;
    }
    return buckets;
  }, [transactions]);

  const statusRows = useMemo(() => {
    const map = {};
    for (const order of orders) {
      if (order.doc_type !== "ordem") continue;
      map[order.status] = (map[order.status] || 0) + 1;
    }
    return ORDER_STATUSES
      .filter((status) => status !== "Orçamento")
      .map((label) => ({ label, color: STATUS_COLORS[label] || "bg-slate-400", value: map[label] || 0 }))
      .filter((row) => row.value > 0);
  }, [orders]);

  const recent = orders.slice(0, 5);
  const firstName = (user?.full_name || "").split(" ")[0] || "bem-vindo";
  const trialDays = role === "admin" && account?.status === "trial" && account?.trial_ends_at
    ? Math.ceil((new Date(account.trial_ends_at) - new Date()) / 86400000)
    : null;

  return (
    <div>
      <section className="hero-panel relative mb-5 overflow-hidden rounded-[26px] px-6 py-7 text-white sm:px-8 sm:py-8">
        <div className="auth-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[hsl(152_70%_48%_/_0.18)] blur-[90px]"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/45">
              {company?.trade_name || company?.name || "Sua empresa"}
            </p>
            <h1 className="mt-2 font-heading text-[27px] font-extrabold leading-tight tracking-[-0.03em] sm:text-[33px]">
              Olá, {firstName}
            </h1>
            <p className="mt-2 max-w-none text-[12.5px] leading-relaxed text-white/55 lg:whitespace-nowrap">
              {role === "technician"
                ? "Acompanhe as ordens de serviço atribuídas a você."
                : "Visão geral da operação — ordens em andamento, faturamento e status da bancada."}
            </p>

            {trialDays !== null && trialDays >= 0 && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3 py-1.5 text-[11px] text-white/75 ring-1 ring-white/[0.14] backdrop-blur">
                <Sparkles className="h-3 w-3 text-[hsl(152_72%_64%)]" />
                Teste · {trialDays} dia(s) restantes
                <Link to="/configuracoes?tab=plano" className="font-semibold text-white underline-offset-2 hover:underline">
                  Ver planos
                </Link>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="h-10 w-[168px] rounded-xl border-white/15 bg-white/[0.08] text-[12.5px] font-medium text-white backdrop-blur hover:bg-white/[0.12] focus:ring-white/25">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {PERIODS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {can.createOrders && (
              <Button
                asChild
                className="h-10 gap-2 rounded-xl bg-white px-4 text-[12.5px] font-semibold text-primary shadow-[0_14px_30px_-18px_rgba(0,0,0,0.9)] hover:bg-white/95"
              >
                <Link to="/ordens/nova"><Plus className="h-4 w-4" /> Nova OS</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      <LoadMoreNotice
        hasMore={truncated}
        label="Volume alto de registros: os números do painel consideram os registros mais recentes e podem estar parciais."
      />
      {truncated && <div className="mb-4" />}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="OS emitidas" value={loading ? "—" : num(counts.total)} hint="Ordens criadas no período" icon={FileText} delay={0} />
        <StatCard label="Aguardando aprovação" value={loading ? "—" : num(counts.awaiting)} hint="Orçamentos aguardando retorno" icon={Clock3} tone="warning" delay={60} />
        <StatCard label="Em execução" value={loading ? "—" : num(counts.running)} hint="OS em fluxo de atendimento" icon={Wrench} tone="info" delay={120} />
        <StatCard label="Entregues" value={loading ? "—" : num(counts.delivered)} hint="Concluídas ou entregues no período" icon={PackageCheck} tone="success" delay={180} />
      </div>

      {can.finance && (
      <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 md:grid-cols-3">
        <div className="surface-hover rounded-2xl border border-border/70 bg-card p-5" style={{ boxShadow: "var(--shadow-soft)" }}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-muted-foreground">Faturamento recebido</p>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/[0.1] text-emerald-600 ring-1 ring-emerald-500/15">
              <TrendingUp className="h-[17px] w-[17px]" />
            </span>
          </div>
          <p className="mt-4 font-heading text-[25px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-emerald-700">
            {brl(money.revenue)}
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground">Pagamentos confirmados no período</p>
        </div>

        <div className="surface-hover rounded-2xl border border-border/70 bg-card p-5" style={{ boxShadow: "var(--shadow-soft)" }}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-muted-foreground">Despesas</p>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500/[0.1] text-rose-600 ring-1 ring-rose-500/15">
              <TrendingDown className="h-[17px] w-[17px]" />
            </span>
          </div>
          <p className="mt-4 font-heading text-[25px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-rose-600">
            {brl(money.expenses)}
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground">Custos e peças pagos no período</p>
        </div>

        <div className="hero-panel relative overflow-hidden rounded-2xl p-5 text-white">
          <div className="auth-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative flex items-start justify-between gap-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-white/50">Saldo do período</p>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.1] text-white/80 ring-1 ring-white/15">
              <Wallet className="h-[17px] w-[17px]" />
            </span>
          </div>
          <p className="relative mt-4 font-heading text-[25px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">
            {brl(money.balance)}
          </p>
          <p className="relative mt-2 text-[11.5px] text-white/50">
            {money.pending > 0 ? `${brl(money.pending)} a receber` : "Entradas menos saídas"}
          </p>
        </div>
      </div>
      )}

            {can.finance ? (
<div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-3">
        <div className="surface p-5 lg:col-span-2">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-[15px] font-bold tracking-[-0.01em]">Faturamento mensal</h2>
              <p className="mt-1 text-[11.5px] text-muted-foreground">Receitas recebidas e despesas pagas nos últimos 6 meses</p>
            </div>
            <div className="hidden items-center gap-3 text-[10.5px] font-medium text-muted-foreground sm:flex">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" /> Receita
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-4" /> Despesa
              </span>
            </div>
          </div>
          {loading ? <Skeleton className="h-[240px] w-full rounded-xl" /> : <FinanceChart data={chartData} />}
        </div>
        {can.viewClients && <StatusBreakdown rows={statusRows} clients={clients} />}
      </div>
      ) : can.viewClients ? (
        <div className="mt-3">
          <StatusBreakdown rows={statusRows} clients={clients} />
        </div>
      ) : null}

      <RecentOrders
        orders={recent}
        showAmounts={role !== "technician"}
        canCreate={can.createOrders}
      />
    </div>
  );
}
