/**
 * Backfill das contas em trial criadas antes da correção do A1.
 *
 * Para cada companyAccount com status "trial", preenche o que faltar:
 * - max_users / max_orders_month com os padrões do trial (3 / 100);
 * - trial_ends_at_ts (Timestamp) a partir de trial_ends_at (string ISO),
 *   que é o campo que as regras do Firestore comparam com request.time.
 *
 * Uso (requer FIREBASE_SERVICE_ACCOUNT no ambiente, igual à API):
 *   node scripts/backfill-trial-accounts.mjs           # prévia, não grava
 *   node scripts/backfill-trial-accounts.mjs --apply   # grava
 *
 * Faça backup/export do Firestore antes de rodar com --apply.
 */
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { Timestamp, getFirestore } from "firebase-admin/firestore";

const TRIAL_MAX_USERS = 3;
const TRIAL_MAX_ORDERS_MONTH = 100;
const apply = process.argv.includes("--apply");

const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!raw) {
  console.error("FIREBASE_SERVICE_ACCOUNT não configurada.");
  process.exit(1);
}
const serviceAccount = JSON.parse(raw);
const app = getApps().length ? getApps()[0] : initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore(app);

const snapshot = await db.collection("companyAccounts").where("status", "==", "trial").get();
let changed = 0;

for (const docSnap of snapshot.docs) {
  const account = docSnap.data();
  const update = {};
  if (!(Number.isInteger(account.max_users) && account.max_users > 0)) {
    update.max_users = TRIAL_MAX_USERS;
  }
  if (!(Number.isInteger(account.max_orders_month) && account.max_orders_month > 0)) {
    update.max_orders_month = TRIAL_MAX_ORDERS_MONTH;
  }
  if (!account.trial_ends_at_ts && account.trial_ends_at) {
    const end = new Date(account.trial_ends_at);
    if (!Number.isNaN(end.getTime())) update.trial_ends_at_ts = Timestamp.fromDate(end);
  }
  if (!Object.keys(update).length) continue;
  changed += 1;
  console.log(`${apply ? "Atualizando" : "[prévia] Atualizaria"} ${docSnap.id}:`, update);
  if (apply) await docSnap.ref.update(update);
}

console.log(
  `${snapshot.size} conta(s) em trial; ${changed} ${apply ? "atualizada(s)" : "seriam atualizadas (rode com --apply para gravar)"}.`,
);
