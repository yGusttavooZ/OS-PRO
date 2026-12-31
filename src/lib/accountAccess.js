/**
 * Regras de acesso da assinatura compartilhadas entre interface e transações.
 *
 * O período de teste dura 14 dias (decisão do produto; é o prazo prometido
 * no cadastro) e usa os mesmos limites padrão do plano de entrada
 * (ver PlanDialog: 3 usuários e 100 OS/mês). Contas antigas criadas sem
 * `max_users`/`max_orders_month` recebem esses padrões enquanto estiverem
 * em trial, para não ficarem bloqueadas; planos pagos com limite 0
 * continuam bloqueados de propósito.
 *
 * As regras do Firestore (firestore.rules) repetem estes valores — ao
 * alterá-los aqui, altere lá também.
 */

export const TRIAL_DAYS = 14;
export const TRIAL_MAX_USERS = 3;
export const TRIAL_MAX_ORDERS_MONTH = 100;

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value?.toDate === "function") {
    const date = value.toDate();
    return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
  }
  if (typeof value?.seconds === "number") return new Date(value.seconds * 1000);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function trialEndsAt(from = new Date()) {
  return new Date(from.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
}

function effectiveLimit(account, field, trialDefault) {
  const value = Number(account?.[field]);
  if (Number.isInteger(value) && value > 0) return value;
  return account?.status === "trial" ? trialDefault : 0;
}

export function effectiveMaxUsers(account) {
  return effectiveLimit(account, "max_users", TRIAL_MAX_USERS);
}

export function effectiveMaxOrdersMonth(account) {
  return effectiveLimit(account, "max_orders_month", TRIAL_MAX_ORDERS_MONTH);
}

export function isTrialExpired(account, now = new Date()) {
  if (account?.status !== "trial") return false;
  const end = parseDate(account.trial_ends_at_ts) || parseDate(account.trial_ends_at);
  // Trial sem data de término válida é tratado como vencido: sem isso,
  // uma conta antiga/incompleta teria acesso ilimitado.
  return !end || end.getTime() <= now.getTime();
}

/** Empresa pode criar OS, convidar equipe e gravar dados do negócio? */
export function accountAllowsBusinessWrites(account, now = new Date()) {
  if (!account) return false;
  if (account.status === "active") return true;
  return account.status === "trial" && !isTrialExpired(account, now);
}

export function accountBlockReason(account, now = new Date()) {
  if (accountAllowsBusinessWrites(account, now)) return null;
  return isTrialExpired(account, now) ? "trial_expired" : "inactive";
}
