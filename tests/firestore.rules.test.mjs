/**
 * Testes das regras do Firestore (rodam no emulador):
 *   npm run test:rules
 * Cobrem os cenários críticos dos achados A1 (trial) e A3 (atendente),
 * mais o isolamento entre empresas.
 */
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  Timestamp,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

let testEnv;

const DAY = 86400000;
const trialAccount = (overrides = {}) => ({
  company_id: "c1",
  status: "trial",
  // Conta antiga: sem max_users/max_orders_month gravados.
  trial_ends_at: new Date(Date.now() + 10 * DAY).toISOString(),
  trial_ends_at_ts: Timestamp.fromMillis(Date.now() + 10 * DAY),
  reserved_users: 1,
  ...overrides,
});

async function seed(db) {
  const batch = writeBatch(db);
  batch.set(doc(db, "companies/c1"), { name: "Empresa 1", owner_uid: "admin1", company_id: "c1" });
  batch.set(doc(db, "companies/c1/members/admin1"), { uid: "admin1", role: "admin", status: "active" });
  batch.set(doc(db, "companies/c1/members/att1"), { uid: "att1", role: "attendant", status: "active" });
  batch.set(doc(db, "companies/c1/members/tech1"), { uid: "tech1", role: "technician", status: "active" });
  batch.set(doc(db, "companies/c1/counters/doc"), { key: "doc", value: 5 });
  batch.set(doc(db, "companyAccounts/c1"), trialAccount());
  // Empresa 2 com trial vencido.
  batch.set(doc(db, "companies/c2"), { name: "Empresa 2", owner_uid: "admin2", company_id: "c2" });
  batch.set(doc(db, "companies/c2/members/admin2"), { uid: "admin2", role: "admin", status: "active" });
  batch.set(doc(db, "companies/c2/counters/doc"), { key: "doc", value: 1 });
  batch.set(doc(db, "companyAccounts/c2"), trialAccount({
    company_id: "c2",
    trial_ends_at: new Date(Date.now() - DAY).toISOString(),
    trial_ends_at_ts: Timestamp.fromMillis(Date.now() - DAY),
  }));
  batch.set(doc(db, "clients/client-c2"), { company_id: "c2", name: "Cliente da empresa 2" });
  batch.set(doc(db, "users/platform1"), { uid: "platform1", platform_role: "platform_admin" });
  batch.set(doc(db, "serviceOrders/quote1"), {
    company_id: "c1", doc_type: "orcamento", status: "Orçamento",
    technician_uid: "", total: 100, items: [],
  });
  await batch.commit();
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-os-pro",
    firestore: {
      rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await seed(context.firestore());
  });
});

after(async () => {
  await testEnv.cleanup();
});

const as = (uid, email = `${uid}@example.com`) =>
  testEnv.authenticatedContext(uid, { email }).firestore();

test("A3: atendente reserva o próximo número (+1 exato)", async () => {
  const db = as("att1");
  await assertSucceeds(updateDoc(doc(db, "companies/c1/counters/doc"), {
    value: 6,
    updated_at: serverTimestamp(),
  }));
});

test("A3: atendente não pula números nem rebaixa o contador", async () => {
  const db = as("att1");
  await assertFails(updateDoc(doc(db, "companies/c1/counters/doc"), { value: 50 }));
  await assertFails(updateDoc(doc(db, "companies/c1/counters/doc"), { value: 1 }));
});

test("A3: técnico não mexe no contador", async () => {
  const db = as("tech1");
  await assertFails(updateDoc(doc(db, "companies/c1/counters/doc"), { value: 6 }));
});

test("isolamento: atendente da empresa 1 não toca no contador da empresa 2", async () => {
  const db = as("att1");
  await assertFails(updateDoc(doc(db, "companies/c2/counters/doc"), { value: 2 }));
  await assertFails(getDoc(doc(db, "clients/client-c2")));
});

test("A1: atendente cria OS em trial válido (conta antiga sem limites) com consumo mensal", async () => {
  const db = as("att1");
  const now = new Date();
  const batch = writeBatch(db);
  batch.update(doc(db, "companyAccounts/c1"), {
    orders_month_year: now.getUTCFullYear(),
    orders_month_number: now.getUTCMonth() + 1,
    orders_month_count: 1,
    orders_month_updated_at: serverTimestamp(),
  });
  batch.set(doc(db, "serviceOrders/os1"), {
    company_id: "c1",
    doc_type: "ordem",
    status: "Aprovado",
    technician_uid: "",
  });
  await assertSucceeds(batch.commit());
});

test("A1: OS acima do limite do trial (100/mês) é barrada", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const now = new Date();
    await updateDoc(doc(context.firestore(), "companyAccounts/c1"), {
      orders_month_year: now.getUTCFullYear(),
      orders_month_number: now.getUTCMonth() + 1,
      orders_month_count: 100,
    });
  });
  const db = as("admin1");
  const now = new Date();
  const batch = writeBatch(db);
  batch.update(doc(db, "companyAccounts/c1"), {
    orders_month_year: now.getUTCFullYear(),
    orders_month_number: now.getUTCMonth() + 1,
    orders_month_count: 101,
    orders_month_updated_at: serverTimestamp(),
  });
  batch.set(doc(db, "serviceOrders/os-over"), {
    company_id: "c1",
    doc_type: "ordem",
    status: "Aprovado",
    technician_uid: "",
  });
  await assertFails(batch.commit());
});

test("A1: admin convida equipe em trial válido (vaga dentro do padrão de 3)", async () => {
  const db = as("admin1");
  const email = "novo@example.com";
  const batch = writeBatch(db);
  batch.update(doc(db, "companyAccounts/c1"), {
    reserved_users: 2,
    seat_change_email: email,
    seat_change_member_id: email,
    seat_change_action: "reserve",
    seat_change_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  batch.set(doc(db, `memberships/${email}`), {
    user_email: email,
    company_id: "c1",
    role: "attendant",
    status: "invited",
  });
  batch.set(doc(db, `invites/${email}`), {
    email,
    company_id: "c1",
    role: "attendant",
    status: "pending",
  });
  await assertSucceeds(batch.commit());
});

test("A1: trial vencido não cria cliente nem OS, mas pode solicitar plano", async () => {
  const db = as("admin2");
  await assertFails(setDoc(doc(db, "clients/novo"), { company_id: "c2", name: "X" }));
  await assertFails(setDoc(doc(db, "serviceOrders/os2"), {
    company_id: "c2",
    doc_type: "orcamento",
    status: "Orçamento",
    technician_uid: "",
  }));
  await assertSucceeds(setDoc(doc(db, "planRequests/req1"), {
    company_id: "c2",
    plan_id: "plano1",
    status: "pending",
  }));
});

test("A1: dono não cria conta com limites acima do trial", async () => {
  const db = as("dono3");
  const batch = writeBatch(db);
  batch.set(doc(db, "companies/c3"), { name: "Empresa 3", owner_uid: "dono3", company_id: "c3" });
  batch.set(doc(db, "companies/c3/members/dono3"), { uid: "dono3", role: "admin", status: "active" });
  batch.set(doc(db, "companyAccounts/c3"), {
    company_id: "c3",
    status: "trial",
    reserved_users: 1,
    max_users: 999,
    max_orders_month: 99999,
    trial_ends_at_ts: Timestamp.fromMillis(Date.now() + 14 * DAY),
  });
  await assertFails(batch.commit());
});

test("A1: onboarding com trial de 14 dias e limites padrão é aceito", async () => {
  const db = as("dono3");
  const batch = writeBatch(db);
  batch.set(doc(db, "companies/c3"), { name: "Empresa 3", owner_uid: "dono3", company_id: "c3" });
  batch.set(doc(db, "companies/c3/members/dono3"), { uid: "dono3", role: "admin", status: "active" });
  batch.set(doc(db, "companies/c3/counters/doc"), { key: "doc", value: 1 });
  batch.set(doc(db, "companyAccounts/c3"), {
    company_id: "c3",
    status: "trial",
    reserved_users: 1,
    max_users: 3,
    max_orders_month: 100,
    trial_ends_at_ts: Timestamp.fromMillis(Date.now() + 14 * DAY - 60000),
  });
  await assertSucceeds(batch.commit());
});

test("M1: validação rejeita total negativo, status inventado e tipos errados", async () => {
  const db = as("admin1");
  await assertFails(setDoc(doc(db, "serviceOrders/bad1"), {
    company_id: "c1", doc_type: "orcamento", status: "Orçamento",
    technician_uid: "", total: -50,
  }));
  await assertFails(setDoc(doc(db, "serviceOrders/bad2"), {
    company_id: "c1", doc_type: "orcamento", status: "Inventado",
    technician_uid: "", total: 10,
  }));
  await assertFails(setDoc(doc(db, "serviceOrders/bad3"), {
    company_id: "c1", doc_type: "orcamento", status: "Orçamento",
    technician_uid: "", total: "cem",
  }));
  await assertFails(setDoc(doc(db, "clients/sem-nome"), { company_id: "c1", name: "" }));
  await assertFails(setDoc(doc(db, "transactions/bad"), {
    company_id: "c1", type: "income", status: "received", amount: -1,
  }));
  await assertFails(setDoc(doc(db, "transactions/bad2"), {
    company_id: "c1", type: "income", status: "voando", amount: 10,
  }));
  // Payload válido continua passando.
  await assertSucceeds(setDoc(doc(db, "clients/ok"), { company_id: "c1", name: "Cliente OK" }));
  await assertSucceeds(setDoc(doc(db, "transactions/ok"), {
    company_id: "c1", type: "income", status: "received", amount: 10,
  }));
});

test("M1: auditoria e histórico não são forjáveis em nome de outro usuário", async () => {
  const db = as("att1");
  await assertFails(setDoc(doc(db, "auditLogs/forjado"), {
    company_id: "c1", actor_uid: "admin1", action: "create_order",
  }));
  await assertSucceeds(setDoc(doc(db, "auditLogs/proprio"), {
    company_id: "c1", actor_uid: "att1", action: "create_order",
  }));
  await assertFails(setDoc(doc(db, "orderEvents/forjado"), {
    company_id: "c1", order_id: "quote1", actor_uid: "admin1",
    from_status: "", to_status: "Aprovado",
  }));
  await assertSucceeds(setDoc(doc(db, "orderEvents/proprio"), {
    company_id: "c1", order_id: "quote1", actor_uid: "att1",
    from_status: "", to_status: "Aprovado",
  }));
});

test("M2: atendente converte orçamento na mesma transação que cria a OS", async () => {
  const db = as("att1");
  const now = new Date();
  const batch = writeBatch(db);
  batch.update(doc(db, "companies/c1/counters/doc"), { value: 6, updated_at: serverTimestamp() });
  batch.update(doc(db, "companyAccounts/c1"), {
    orders_month_year: now.getUTCFullYear(),
    orders_month_number: now.getUTCMonth() + 1,
    orders_month_count: 1,
    orders_month_updated_at: serverTimestamp(),
  });
  batch.set(doc(db, "serviceOrders/conv_quote1"), {
    company_id: "c1", doc_type: "ordem", status: "Aprovado",
    technician_uid: "", total: 100, items: [], source_quote_id: "quote1",
    number: 5, number_label: "OS-0005",
  });
  batch.update(doc(db, "serviceOrders/quote1"), {
    status: "Aprovado",
    converted_order_id: "conv_quote1",
    converted_order_label: "OS-0005",
    updated_date: now.toISOString(),
    updated_at: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
});

test("M2: atendente não usa a conversão para mudar status de OS comum", async () => {
  const db = as("att1");
  await assertFails(updateDoc(doc(db, "serviceOrders/quote1"), {
    status: "Entregue",
    converted_order_id: "conv_quote1",
    updated_at: serverTimestamp(),
  }));
});

test("B1: clientErrors só o autor registra e só platform_admin lê", async () => {
  const db = as("att1");
  await assertSucceeds(setDoc(doc(db, "clientErrors/err1"), {
    uid: "att1", message: "boom", context: "window.onerror",
    path: "/ordens", created_at: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(db, "clientErrors/err2"), {
    uid: "admin1", message: "forjado", created_at: serverTimestamp(),
  }));
  await assertFails(getDoc(doc(db, "clientErrors/err1")));
  const platform = as("platform1");
  await assertSucceeds(getDoc(doc(platform, "clientErrors/err1")));
});

test("M6: logo base64 acima do teto é rejeitada nas regras", async () => {
  const db = as("admin1");
  await assertFails(updateDoc(doc(db, "companies/c1"), {
    logo_base64: "x".repeat(500001),
  }));
  await assertSucceeds(updateDoc(doc(db, "companies/c1"), {
    logo_base64: "data:image/webp;base64,abc",
  }));
});
