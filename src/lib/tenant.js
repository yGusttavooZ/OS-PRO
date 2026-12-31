import {
  Timestamp, addDoc, collection, deleteDoc, doc, getCountFromServer, getDoc, getDocs,
  limit as firestoreLimit, orderBy, query, runTransaction, serverTimestamp,
  updateDoc, where, writeBatch,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { buildSubscriptionEvent } from "@/lib/subscriptions";
import {
  accountAllowsBusinessWrites, effectiveMaxOrdersMonth, isTrialExpired,
} from "@/lib/accountAccess";
import { onAuthStateChanged } from "firebase/auth";

export const ORDER_STATUSES = [
  "Orçamento", "Aguardando aprovação", "Aprovado", "Aguardando equipamento",
  "Em execução", "Aguardando peça", "Concluído", "Aguardando retirada",
  "Entregue", "Cancelado",
];
export const FINAL_STATUSES = ["Entregue", "Cancelado"];
export const COMPANY_ROLES = [
  { value: "admin", label: "Administrador", hint: "Acesso total à empresa, equipe e financeiro" },
  { value: "technician", label: "Técnico", hint: "OS atribuídas, diagnóstico e atualização de status" },
  { value: "attendant", label: "Atendente", hint: "Clientes, equipamentos, orçamentos e ordens de serviço" },
];
export const DEFAULT_WARRANTY = "A garantia cobre exclusivamente os serviços executados e as peças substituídas nesta ordem de serviço, pelo prazo indicado acima, contado da data de entrega do equipamento. Não estão cobertos danos por mau uso, quedas, oxidação, sobrecarga elétrica, violação por terceiros, vírus e arquivos pessoais. Os dados armazenados no equipamento são de responsabilidade do cliente, sendo recomendado backup prévio. Equipamentos não retirados em até 90 dias após a comunicação de conclusão poderão ser considerados abandonados, conforme o artigo 1.275 do Código Civil.";

export const myCompanyId = (user) => user?.company_id || user?.data?.company_id || null;
export const docLabel = (docType, number) => `${docType === "orcamento" ? "ORC" : "OS"}-${String(number || 0).padStart(4, "0")}`;
export const buildSearchKey = (...parts) => parts.map((p) => String(p || "").toLowerCase().trim()).filter(Boolean).join(" ");
const round = (v) => Math.round((Number(v) || 0) * 100) / 100;

export function computeTotals(items = [], discount = 0, surcharge = 0) {
  let services = 0;
  let parts = 0;
  for (const item of items) {
    const line = (Number(item?.qty) || 0) * (Number(item?.unit_price) || 0);
    if (item?.kind === "part") parts += line;
    else services += line;
  }
  return {
    services_total: round(services),
    parts_total: round(parts),
    total: round(Math.max(0, services + parts - (Number(discount) || 0) + (Number(surcharge) || 0))),
  };
}

const COLLECTIONS = {
  Company: "companies",
  CompanyAccount: "companyAccounts",
  Membership: "memberships",
  ServiceOrder: "serviceOrders",
  Client: "clients",
  Equipment: "equipment",
  Transaction: "transactions",
  OrderEvent: "orderEvents",
  AuditLog: "auditLogs",
  Counter: "counters",
  Plan: "plans",
  PlanRequest: "planRequests",
  SubscriptionEvent: "subscriptionEvents",
  ClientError: "clientErrors",
};

const READ_TTL = 12000;
const readCache = new Map();
const inFlight = new Map();
let cacheUserId = auth.currentUser?.uid || null;

// Nunca reutilize dados lidos por uma conta após a troca de usuário.
onAuthStateChanged(auth, (user) => {
  const nextUserId = user?.uid || null;
  if (nextUserId !== cacheUserId) {
    cacheUserId = nextUserId;
    readCache.clear();
    inFlight.clear();
  }
});

export function invalidateTenantCache(...entityNames) {
  for (const key of [...readCache.keys()]) {
    if (!entityNames.length || entityNames.some((name) => key.includes(`::${name}::`))) readCache.delete(key);
  }
}

function collectionName(entityName) {
  const name = COLLECTIONS[entityName];
  if (!name) throw new Error(`Coleção Firestore não configurada para ${entityName}.`);
  return name;
}

function normalizeSnapshot(snapshot) {
  return { id: snapshot.id, ...snapshot.data() };
}

function matchesLocal(value, condition) {
  if (condition && typeof condition === "object" && !Array.isArray(condition)) {
    if (Object.prototype.hasOwnProperty.call(condition, "$regex")) {
      // Busca literal (não regex): o texto do usuário nunca vira padrão,
      // então buscar por "[" ou "(" encontra o texto em vez de falhar.
      return String(value ?? "").toLowerCase().includes(String(condition.$regex).toLowerCase());
    }
    if (Object.prototype.hasOwnProperty.call(condition, "$gte") && !(value >= condition.$gte)) return false;
    if (Object.prototype.hasOwnProperty.call(condition, "$lte") && !(value <= condition.$lte)) return false;
    if (Object.prototype.hasOwnProperty.call(condition, "$gt") && !(value > condition.$gt)) return false;
    if (Object.prototype.hasOwnProperty.call(condition, "$lt") && !(value < condition.$lt)) return false;
    return true;
  }
  return value === condition;
}

// Teto de varredura da busca local (search_key): acima disso a busca
// pode não enxergar registros antigos, e isso é sinalizado em `truncated`
// para a tela avisar em vez de mostrar resultado parcial como se fosse total.
export const LOCAL_SEARCH_SCAN_LIMIT = 1000;

/**
 * Lista registros com metadados de corte.
 * Retorna { rows, hasMore, truncated }:
 * - hasMore: existem mais registros além do limite pedido (a tela deve
 *   oferecer "carregar mais" em vez de fingir que a lista acabou);
 * - truncated: a busca local atingiu o teto de varredura.
 * options: { sort, limit, offset } — offset é aplicado sobre a janela
 * ordenada (busca limit+offset+1 no servidor, sem baixar a coleção).
 */
export async function pagedPage(entityName, filters = {}, options = {}) {
  const userId = auth.currentUser?.uid || "anonymous";
  const cacheKey = `${userId}::${entityName}::${JSON.stringify(filters || {})}::${JSON.stringify(options || {})}`;
  const cached = readCache.get(cacheKey);
  if (cached && Date.now() - cached.at < READ_TTL) return cached.data;
  if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

  const limit = Number(options?.limit) > 0 ? Number(options.limit) : 0;
  const offset = Number(options?.offset) > 0 ? Number(options.offset) : 0;

  const task = (async () => {
    if (Object.prototype.hasOwnProperty.call(filters || {}, "id")) {
      const { id, ...otherFilters } = filters;
      const snapshot = await getDoc(doc(db, collectionName(entityName), String(id)));
      const rows = snapshot.exists() ? [normalizeSnapshot(snapshot)] : [];
      const matched = rows.filter((row) =>
        Object.entries(otherFilters).every(([field, condition]) => matchesLocal(row[field], condition))
      );
      const page = { rows: matched, hasMore: false, truncated: false };
      readCache.set(cacheKey, { at: Date.now(), data: page });
      return page;
    }

    const constraints = [];
    const localFilters = [];
    for (const [field, condition] of Object.entries(filters || {})) {
      if (condition && typeof condition === "object" && !Array.isArray(condition)) {
        if (Object.prototype.hasOwnProperty.call(condition, "$regex")) {
          localFilters.push([field, condition]);
          continue;
        }
        for (const [operator, value] of Object.entries(condition)) {
          const op = { $gte: ">=", $lte: "<=", $gt: ">", $lt: "<" }[operator];
          if (!op) continue;
          constraints.push(where(field, op, value));
        }
      } else {
        constraints.push(where(field, "==", condition));
      }
    }

    const sortValue = options?.sort || "";
    const sortField = sortValue.replace(/^-/, "");
    const descending = sortValue.startsWith("-");
    // Técnico: ordenação local para não exigir índice composto novo.
    const localSort = Boolean(filters?.technician_uid);
    const localWindow = localFilters.length > 0 || localSort;
    if (sortField && !localWindow) constraints.push(orderBy(sortField, descending ? "desc" : "asc"));
    if (localFilters.length) {
      // Busca local varre no máximo LOCAL_SEARCH_SCAN_LIMIT registros.
      constraints.push(firestoreLimit(LOCAL_SEARCH_SCAN_LIMIT + 1));
    } else if (limit && !localSort) {
      // +1 para saber se há próxima página sem contar a coleção inteira.
      constraints.push(firestoreLimit(offset + limit + 1));
    }

    const snapshot = await getDocs(query(collection(db, collectionName(entityName)), ...constraints));
    let rows = snapshot.docs.map(normalizeSnapshot);
    const truncated = localFilters.length > 0 && rows.length > LOCAL_SEARCH_SCAN_LIMIT;
    if (truncated) rows = rows.slice(0, LOCAL_SEARCH_SCAN_LIMIT);
    rows = rows.filter((row) => Object.entries(filters || {}).every(([field, condition]) => matchesLocal(row[field], condition)));
    if (sortField && localWindow) {
      rows.sort((a, b) => {
        const av = a[sortField] ?? "";
        const bv = b[sortField] ?? "";
        const cmp = av > bv ? 1 : av < bv ? -1 : 0;
        return descending ? -cmp : cmp;
      });
    }
    let hasMore = false;
    if (limit) {
      hasMore = rows.length > offset + limit;
      rows = rows.slice(offset, offset + limit);
    } else if (offset) {
      rows = rows.slice(offset);
    }
    const page = { rows, hasMore, truncated };
    readCache.set(cacheKey, { at: Date.now(), data: page });
    return page;
  })().finally(() => inFlight.delete(cacheKey));

  inFlight.set(cacheKey, task);
  return task;
}

export async function paged(entityName, filters = {}, options = {}) {
  const page = await pagedPage(entityName, filters, options);
  return page.rows;
}

export async function createRecord(entityName, payload) {
  const now = new Date().toISOString();
  const record = { ...payload, created_date: payload.created_date || now, updated_date: now, created_at: serverTimestamp(), updated_at: serverTimestamp() };
  const ref = await addDoc(collection(db, collectionName(entityName)), record);
  invalidateTenantCache(entityName);
  return { id: ref.id, ...record };
}

function stampNewRecord(payload, now = new Date()) {
  const nowIso = now.toISOString();
  return {
    ...payload,
    created_date: payload.created_date || nowIso,
    updated_date: nowIso,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  };
}

function auditRecord(company, user, action, target, note) {
  return stampNewRecord({
    company_id: company?.id || "", company_name: company?.name || "",
    // actor_uid precisa ser o uid autenticado: as regras conferem isso
    // para a auditoria não ser forjável em nome de outra pessoa.
    actor_uid: auth.currentUser?.uid || user?.uid || "",
    actor_email: user?.email || "",
    actor_role: user?.company_role || user?.role || "", action,
    target: target || "", note: note || "", at: new Date().toISOString(),
  });
}

function orderEventRecord(company, user, order, fromStatus, toStatus, note) {
  return stampNewRecord({
    company_id: company.id, order_id: order.id, order_label: order.number_label,
    from_status: fromStatus || "", to_status: toStatus || "", note: note || "",
    actor_uid: auth.currentUser?.uid || user?.uid || "",
    user_name: user?.full_name || user?.email || "", user_email: user?.email || "",
    at: new Date().toISOString(),
  });
}

/**
 * Valida a conta e prepara a atualização do consumo mensal dentro de uma
 * transação já aberta. Lança erro (abortando tudo) se o plano não permite.
 */
function monthlyUsageUpdate(account, now) {
  if (!account) throw new Error("Assinatura da empresa não encontrada.");
  if (!accountAllowsBusinessWrites(account, now)) {
    throw new Error(isTrialExpired(account, now)
      ? "O período de teste terminou. Contrate um plano para criar novas OS."
      : "A assinatura da empresa não está ativa. Não é possível criar novas OS.");
  }
  const maxOrders = effectiveMaxOrdersMonth(account);
  if (maxOrders < 1) throw new Error("O plano atual não permite criar ordens de serviço.");
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  const sameMonth = account.orders_month_year === year && account.orders_month_number === month;
  const nextCount = sameMonth ? (Number(account.orders_month_count) || 0) + 1 : 1;
  if (nextCount > maxOrders) {
    throw new Error(`Limite mensal atingido: ${maxOrders} ordens de serviço. O limite será renovado no próximo mês.`);
  }
  return {
    orders_month_year: year, orders_month_number: month,
    orders_month_count: nextCount, orders_month_updated_at: serverTimestamp(),
  };
}

function counterAdvance(counterSnap, company) {
  const start = Number(company.doc_start_number) > 0 ? Number(company.doc_start_number) : 1;
  if (!counterSnap.exists()) {
    return { number: start, write: { key: "doc", value: start + 1, updated_at: serverTimestamp() }, create: true };
  }
  const current = Number(counterSnap.data().value) || start;
  return { number: current, write: { value: current + 1, updated_at: serverTimestamp() }, create: false };
}

export async function updateRecord(entityName, id, payload) {
  const data = { ...payload, updated_date: new Date().toISOString(), updated_at: serverTimestamp() };
  await updateDoc(doc(db, collectionName(entityName), id), data);
  invalidateTenantCache(entityName);
  return { id, ...data };
}

/** Confirma a contratação e ativa a assinatura junto com a conclusão da solicitação. */

/** Salva alterações administrativas e registra o evento no mesmo commit Firestore. */
export async function saveCompanySubscriptionAccount({ companyId, accountId, payload }) {
  if (!companyId || !payload) throw new Error("Empresa ou dados da assinatura não informados.");
  const accountRef = doc(db, "companyAccounts", accountId || companyId);
  const eventRef = doc(collection(db, "subscriptionEvents"));
  const now = new Date();

  await runTransaction(db, async (transaction) => {
    const accountSnap = await transaction.get(accountRef);
    const previous = accountSnap.exists() ? accountSnap.data() : {};
    const nextStatus = payload.status || previous.status || "trial";
    const changed = !accountSnap.exists()
      || previous.status !== nextStatus
      || previous.plan_id !== (payload.plan_id || "")
      || previous.plan_name !== (payload.plan_name || "")
      || Number(previous.price || 0) !== Number(payload.price || 0)
      || previous.trial_ends_at !== (payload.trial_ends_at || "")
      || previous.current_period_end !== (payload.current_period_end || "");

    const trialEnd = payload.trial_ends_at ? new Date(payload.trial_ends_at) : null;
    transaction.set(accountRef, {
      ...payload,
      // Espelho em Timestamp: as regras do Firestore não comparam a
      // string ISO de trial_ends_at com request.time.
      trial_ends_at_ts: trialEnd && !Number.isNaN(trialEnd.getTime())
        ? Timestamp.fromDate(trialEnd) : null,
      company_id: companyId,
      updated_at: serverTimestamp(),
      ...(accountSnap.exists() ? {} : { created_at: serverTimestamp() }),
    }, { merge: true });

    if (changed) {
      const event = buildSubscriptionEvent({
        type: accountSnap.exists() ? "admin_update" : "admin_created",
        status: nextStatus,
        description: accountSnap.exists()
          ? "Assinatura atualizada manualmente pelo painel administrativo."
          : "Cadastro de assinatura criado manualmente pelo painel administrativo.",
        source: "platform_admin",
        actorUid: auth.currentUser?.uid || null,
        occurredAt: now.toISOString(),
        metadata: {
          previous_status: previous.status || "not_created",
          previous_plan_id: previous.plan_id || null,
          previous_plan_name: previous.plan_name || null,
          new_plan_id: payload.plan_id || null,
          plan_name: payload.plan_name || previous.plan_name || "",
          previous_amount: Number(previous.price) || 0,
          amount: Number(payload.price) || 0,
          previous_trial_ends_at: previous.trial_ends_at || null,
          trial_ends_at: payload.trial_ends_at || null,
          previous_period_end: previous.current_period_end || null,
          current_period_end: payload.current_period_end || null,
          payment_provider: null,
          payment_confirmed_by_provider: false,
        },
      });
      transaction.set(eventRef, {
        ...event,
        company_id: companyId,
        company_name: payload.company_name || previous.company_name || "",
        created_date: now.toISOString(),
        created_at: serverTimestamp(),
      });
    }
  });

  invalidateTenantCache("CompanyAccount", "SubscriptionEvent");
}

export async function activatePlanRequest(request) {
  if (!request?.id || !request?.company_id || !request?.plan_id) {
    throw new Error("A solicitação não contém empresa ou plano válido.");
  }

  const requestRef = doc(db, "planRequests", request.id);
  const planRef = doc(db, "plans", request.plan_id);
  const accountRef = doc(db, "companyAccounts", request.company_id);
  const eventRef = doc(collection(db, "subscriptionEvents"));
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await runTransaction(db, async (transaction) => {
    const [requestSnap, planSnap, accountSnap] = await Promise.all([
      transaction.get(requestRef),
      transaction.get(planRef),
      transaction.get(accountRef),
    ]);

    if (!requestSnap.exists()) throw new Error("Solicitação não encontrada.");
    if (!planSnap.exists()) throw new Error("O plano solicitado não existe mais.");
    const plan = planSnap.data();
    if (plan.active === false) throw new Error("Este plano está inativo e não pode ser ativado.");
    const currentRequest = requestSnap.data();
    if (currentRequest.company_id !== request.company_id || currentRequest.plan_id !== request.plan_id) {
      throw new Error("Os dados da solicitação foram alterados. Atualize a página.");
    }
    if (["canceled"].includes(currentRequest.status)) {
      throw new Error("Uma solicitação cancelada não pode ativar uma assinatura.");
    }

    const previousAccount = accountSnap.exists() ? accountSnap.data() : {};
    const event = buildSubscriptionEvent({
      type: "admin_activation",
      status: "active",
      description: "Assinatura ativada manualmente pelo painel administrativo.",
      source: "platform_admin",
      actorUid: auth.currentUser?.uid || null,
      occurredAt: now.toISOString(),
      metadata: {
        request_id: request.id,
        previous_status: previousAccount.status || "not_created",
        previous_plan_id: previousAccount.plan_id || null,
        new_plan_id: planSnap.id,
        plan_name: plan.name || currentRequest.plan_name || "",
        amount: Number(plan.price_monthly) || 0,
        payment_provider: null,
        payment_confirmed_by_provider: false,
      },
    });

    transaction.set(accountRef, {
      company_id: request.company_id,
      company_name: currentRequest.company_name || request.company_name || "",
      status: "active",
      plan_id: planSnap.id,
      plan_name: plan.name || currentRequest.plan_name || "",
      price: Number(plan.price_monthly) || 0,
      max_users: Number(plan.max_users) || 0,
      max_orders_month: Number(plan.max_orders_month) || 0,
      // Migração segura: a empresa atual possui somente o administrador inicial.
      reserved_users: Number.isInteger(accountSnap.data()?.reserved_users)
        ? accountSnap.data().reserved_users : 1,
      trial_ends_at: "",
      trial_ends_at_ts: null,
      current_period_end: periodEnd.toISOString(),
      updated_at: serverTimestamp(),
      ...(accountSnap.exists() ? {} : { created_at: serverTimestamp() }),
    }, { merge: true });

    transaction.set(eventRef, {
      ...event,
      company_id: request.company_id,
      company_name: currentRequest.company_name || request.company_name || "",
      created_date: now.toISOString(),
      created_at: serverTimestamp(),
    });

    transaction.update(requestRef, {
      status: "done",
      updated_date: now.toISOString(),
      updated_at: serverTimestamp(),
    });
  });

  invalidateTenantCache("CompanyAccount", "PlanRequest", "SubscriptionEvent");
}

export async function deleteRecord(entityName, id) {
  await deleteDoc(doc(db, collectionName(entityName), id));
  invalidateTenantCache(entityName);
}

export async function deleteRecords(entityName, filters = {}) {
  const rows = await paged(entityName, filters);
  // Batch em lotes (limite de 500 operações por batch no Firestore):
  // ou apaga o lote inteiro, ou nada dele — sem exclusão pela metade
  // silenciosa como no Promise.all de deleteDoc.
  for (let i = 0; i < rows.length; i += 450) {
    const batch = writeBatch(db);
    for (const row of rows.slice(i, i + 450)) {
      batch.delete(doc(db, collectionName(entityName), row.id));
    }
    await batch.commit();
  }
  invalidateTenantCache(entityName);
  return rows.length;
}

/**
 * Exclui a OS e o histórico dela. O último batch apaga os eventos
 * restantes e a OS juntos; se algo falhar antes, a OS continua
 * existindo e a operação pode ser repetida sem deixar órfãos.
 */
export async function deleteOrderWithEvents({ company, order }) {
  const events = await paged("OrderEvent", { company_id: company.id, order_id: order.id });
  const orderRef = doc(db, "serviceOrders", order.id);
  if (events.length <= 449) {
    const batch = writeBatch(db);
    for (const event of events) batch.delete(doc(db, "orderEvents", event.id));
    batch.delete(orderRef);
    await batch.commit();
  } else {
    for (let i = 0; i < events.length - 449; i += 450) {
      const batch = writeBatch(db);
      for (const event of events.slice(i, i + 450)) batch.delete(doc(db, "orderEvents", event.id));
      await batch.commit();
    }
    const remaining = events.slice(Math.max(0, events.length - 449));
    const batch = writeBatch(db);
    for (const event of remaining) batch.delete(doc(db, "orderEvents", event.id));
    batch.delete(orderRef);
    await batch.commit();
  }
  invalidateTenantCache("ServiceOrder", "OrderEvent");
}

export async function countRecords(entityName, filters = {}) {
  const constraints = Object.entries(filters).map(([field, value]) => where(field, "==", value));
  const result = await getCountFromServer(query(collection(db, collectionName(entityName)), ...constraints));
  return result.data().count;
}

/** Reserva atômica do próximo número para evitar duplicidade entre usuários simultâneos. */
export async function nextDocNumber(company) {
  if (!company?.id) throw new Error("Empresa não identificada para gerar o documento.");
  const start = Number(company.doc_start_number) > 0 ? Number(company.doc_start_number) : 1;
  const counterRef = doc(db, "companies", company.id, "counters", "doc");
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(counterRef);
    if (!snapshot.exists()) {
      transaction.set(counterRef, { key: "doc", value: start + 1, updated_at: serverTimestamp() });
      return start;
    }
    const current = Number(snapshot.data().value) || start;
    transaction.update(counterRef, { value: current + 1, updated_at: serverTimestamp() });
    return current;
  });
}

export async function logAudit(company, user, action, target, note) {
  try {
    const record = auditRecord(company, user, action, target, note);
    const ref = await addDoc(collection(db, "auditLogs"), record);
    invalidateTenantCache("AuditLog");
    return { id: ref.id, ...record };
  } catch (error) {
    console.warn("Não foi possível registrar a auditoria", error);
  }
}

export async function addOrderEvent(company, user, order, fromStatus, toStatus, note) {
  const record = orderEventRecord(company, user, order, fromStatus, toStatus, note);
  const ref = await addDoc(collection(db, "orderEvents"), record);
  invalidateTenantCache("OrderEvent");
  return { id: ref.id, ...record };
}

export function orderPayload({ company, payload, number, docType, status, totals, items }) {
  return {
    company_id: company.id, number, number_label: docLabel(docType, number),
    doc_type: docType, status,
    client_id: payload.client_id || "", client_name: payload.client_name || "",
    client_document: payload.client_document || "", client_phone: payload.client_phone || "",
    client_email: payload.client_email || "", client_address: payload.client_address || "",
    equipment_id: payload.equipment_id || "", equipment_name: payload.equipment_name || "",
    equipment_brand: payload.equipment_brand || "", equipment_model: payload.equipment_model || "",
    equipment_serial: payload.equipment_serial || "", equipment_accessories: payload.equipment_accessories || "",
    equipment_condition: payload.equipment_condition || "", reported_issue: payload.reported_issue || "",
    diagnosis: payload.diagnosis || "", solution: payload.solution || "", items: items || [],
    services_total: totals.services_total, parts_total: totals.parts_total,
    discount: Number(payload.discount) || 0, surcharge: Number(payload.surcharge) || 0,
    total: totals.total, technician: payload.technician || "",
    technician_uid: payload.technician_uid || "", notes: payload.notes || "",
    warranty_terms: payload.warranty_terms || "",
    warranty_terms_source: payload.warranty_terms_source || (
      String(payload.warranty_terms || "").trim() === String(company.warranty_terms || DEFAULT_WARRANTY).trim()
        ? "company_default"
        : "custom"
    ),
    warranty_days: Number(payload.warranty_days) || 90,
    source_quote_id: payload.source_quote_id || "",
    converted_order_id: payload.converted_order_id || "",
    converted_order_label: payload.converted_order_label || "",
    idempotency_key: payload.idempotency_key || "",
    search_key: buildSearchKey(docLabel(docType, number), payload.client_name, payload.client_document, payload.equipment_name, payload.equipment_serial, payload.reported_issue),
  };
}

/**
 * Cria OS/orçamento numa transação única: contador (número), consumo
 * mensal do plano, equipamento novo (se houver), documento, evento de
 * histórico e auditoria. Ou grava tudo, ou nada — sem número queimado,
 * equipamento órfão ou OS sem histórico.
 *
 * payload.idempotency_key (gerada uma vez pelo formulário): se a
 * gravação tiver sucesso mas a resposta se perder, repetir o envio com
 * a mesma chave devolve o documento já criado em vez de duplicar.
 * payload.equipment_new: dados de equipamento ainda não cadastrado,
 * criado na mesma transação.
 */
export async function createDocument({ company, user, payload }) {
  const docType = payload.doc_type === "ordem" ? "ordem" : "orcamento";
  const items = (payload.items || []).filter((item) => String(item?.description || "").trim());
  const totals = computeTotals(items, payload.discount, payload.surcharge);
  const status = payload.status || (docType === "ordem" ? "Aprovado" : "Orçamento");
  const now = new Date();
  const idempotencyKey = String(payload.idempotency_key || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  const orderRef = idempotencyKey
    ? doc(db, "serviceOrders", `req_${idempotencyKey}`)
    : doc(collection(db, "serviceOrders"));
  const counterRef = doc(db, "companies", company.id, "counters", "doc");
  const accountRef = doc(db, "companyAccounts", company.id);
  const equipmentRef = payload.equipment_new ? doc(collection(db, "equipment")) : null;
  const eventRef = doc(collection(db, "orderEvents"));
  const auditRef = doc(collection(db, "auditLogs"));

  let created = null;
  await runTransaction(db, async (transaction) => {
    const [existingSnap, counterSnap, accountSnap] = await Promise.all([
      idempotencyKey ? transaction.get(orderRef) : Promise.resolve(null),
      transaction.get(counterRef),
      docType === "ordem" ? transaction.get(accountRef) : Promise.resolve(null),
    ]);
    if (existingSnap?.exists()) {
      const existing = existingSnap.data();
      if (existing.company_id !== company.id) {
        throw new Error("Esta solicitação já foi usada por outra empresa. Recarregue a página.");
      }
      created = { id: orderRef.id, ...existing };
      return;
    }
    const usage = docType === "ordem"
      ? monthlyUsageUpdate(accountSnap?.exists() ? accountSnap.data() : null, now)
      : null;
    const { number, write: counterWrite, create: counterCreate } = counterAdvance(counterSnap, company);
    const record = orderPayload({
      company,
      payload: {
        ...payload,
        equipment_id: equipmentRef ? equipmentRef.id : payload.equipment_id,
        idempotency_key: idempotencyKey,
      },
      number, docType, status, totals, items,
    });
    record.opened_at = payload.opened_at || now.toISOString();
    record.entry_time = payload.entry_time || now.toTimeString().slice(0, 5);
    const stamped = stampNewRecord(record, now);
    created = { id: orderRef.id, ...stamped };

    if (counterCreate) transaction.set(counterRef, counterWrite);
    else transaction.update(counterRef, counterWrite);
    if (usage) transaction.update(accountRef, usage);
    if (equipmentRef) {
      transaction.set(equipmentRef, stampNewRecord({
        company_id: company.id,
        client_id: payload.client_id || "",
        name: payload.equipment_new.name || payload.equipment_name || "",
        brand: payload.equipment_new.brand || "",
        model: payload.equipment_new.model || "",
        serial: payload.equipment_new.serial || "",
        accessories: payload.equipment_new.accessories || "",
        condition: payload.equipment_new.condition || "",
        notes: payload.equipment_new.notes || "",
        search_key: buildSearchKey(
          payload.equipment_new.name, payload.equipment_new.brand,
          payload.equipment_new.model, payload.equipment_new.serial
        ),
      }, now));
    }
    transaction.set(orderRef, stamped);
    transaction.set(eventRef, orderEventRecord(company, user, created, null, status, "Documento criado"));
    transaction.set(auditRef, auditRecord(company, user, "create_order", created.number_label, `${docType} criado`));
  });

  invalidateTenantCache("ServiceOrder", "CompanyAccount", "Equipment", "OrderEvent", "AuditLog");
  return created;
}

/** Altera o status e grava o evento no histórico no mesmo batch. */
export async function changeOrderStatus({ company, user, order, status, note }) {
  const now = new Date();
  const data = {
    status,
    ...(status === "Entregue" ? { exit_at: now.toISOString(), exit_time: now.toTimeString().slice(0, 5) } : {}),
    updated_date: now.toISOString(),
    updated_at: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.update(doc(db, "serviceOrders", order.id), data);
  batch.set(
    doc(collection(db, "orderEvents")),
    orderEventRecord(company, user, order, order.status, status, note)
  );
  await batch.commit();
  invalidateTenantCache("ServiceOrder", "OrderEvent");
  return { id: order.id, ...data };
}

/**
 * Converte orçamento em OS numa transação única: contador, consumo
 * mensal, nova OS, baixa do orçamento (status + vínculo), eventos e
 * auditoria. Repetir a conversão devolve a OS já criada (id da OS é
 * derivado do orçamento), sem duplicar nem consumir cota de novo.
 */
export async function convertQuote({ company, user, quote }) {
  const now = new Date();
  const quoteRef = doc(db, "serviceOrders", quote.id);
  const orderRef = doc(db, "serviceOrders", `conv_${quote.id}`);
  const counterRef = doc(db, "companies", company.id, "counters", "doc");
  const accountRef = doc(db, "companyAccounts", company.id);
  const quoteEventRef = doc(collection(db, "orderEvents"));
  const orderEventRef = doc(collection(db, "orderEvents"));
  const auditRef = doc(collection(db, "auditLogs"));

  let created = null;
  await runTransaction(db, async (transaction) => {
    const [quoteSnap, existingSnap, counterSnap, accountSnap] = await Promise.all([
      transaction.get(quoteRef),
      transaction.get(orderRef),
      transaction.get(counterRef),
      transaction.get(accountRef),
    ]);
    if (existingSnap.exists()) {
      created = { id: orderRef.id, ...existingSnap.data() };
      return;
    }
    if (!quoteSnap.exists()) throw new Error("Orçamento não encontrado.");
    const currentQuote = quoteSnap.data();
    if (currentQuote.company_id !== company.id || currentQuote.doc_type !== "orcamento") {
      throw new Error("Este documento não é um orçamento desta empresa.");
    }
    if (currentQuote.converted_order_id) {
      throw new Error("Este orçamento já foi convertido em OS.");
    }
    const usage = monthlyUsageUpdate(accountSnap.exists() ? accountSnap.data() : null, now);
    const { number, write: counterWrite, create: counterCreate } = counterAdvance(counterSnap, company);
    const items = (currentQuote.items || []).filter((item) => String(item?.description || "").trim());
    const totals = computeTotals(items, currentQuote.discount, currentQuote.surcharge);
    const record = orderPayload({
      company, docType: "ordem", number, status: "Aprovado", totals, items,
      payload: {
        ...currentQuote, source_quote_id: quote.id, idempotency_key: "",
        converted_order_id: "", converted_order_label: "",
        warranty_terms: currentQuote.warranty_terms || company.warranty_terms || DEFAULT_WARRANTY,
        warranty_days: currentQuote.warranty_days || company.warranty_days || 90,
      },
    });
    record.opened_at = now.toISOString();
    record.entry_time = now.toTimeString().slice(0, 5);
    const stamped = stampNewRecord(record, now);
    created = { id: orderRef.id, ...stamped };

    if (counterCreate) transaction.set(counterRef, counterWrite);
    else transaction.update(counterRef, counterWrite);
    transaction.update(accountRef, usage);
    transaction.set(orderRef, stamped);
    transaction.update(quoteRef, {
      status: "Aprovado",
      converted_order_id: orderRef.id,
      converted_order_label: created.number_label,
      updated_date: now.toISOString(),
      updated_at: serverTimestamp(),
    });
    transaction.set(quoteEventRef, orderEventRecord(
      company, user, { id: quote.id, number_label: currentQuote.number_label },
      currentQuote.status, "Aprovado", `Aprovado e convertido na ${created.number_label}`
    ));
    transaction.set(orderEventRef, orderEventRecord(
      company, user, created, null, "Aprovado",
      `Originada do orçamento ${currentQuote.number_label}`
    ));
    transaction.set(auditRef, auditRecord(
      company, user, "convert_quote", currentQuote.number_label,
      `Convertido em ${created.number_label}`
    ));
  });

  invalidateTenantCache("ServiceOrder", "CompanyAccount", "OrderEvent", "AuditLog");
  return created;
}
