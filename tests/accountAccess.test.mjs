import assert from "node:assert/strict";
import { test } from "node:test";
import {
  TRIAL_DAYS,
  TRIAL_MAX_ORDERS_MONTH,
  TRIAL_MAX_USERS,
  accountAllowsBusinessWrites,
  accountBlockReason,
  effectiveMaxOrdersMonth,
  effectiveMaxUsers,
  isTrialExpired,
  trialEndsAt,
} from "../src/lib/accountAccess.js";

const now = new Date("2026-12-30T12:00:00.000Z");
const future = new Date(now.getTime() + 5 * 86400000).toISOString();
const past = new Date(now.getTime() - 86400000).toISOString();

test("trial dura 14 dias", () => {
  assert.equal(TRIAL_DAYS, 14);
  assert.equal(trialEndsAt(now).getTime() - now.getTime(), 14 * 86400000);
});

test("empresa nova em trial usa os limites padrão do plano de entrada", () => {
  const account = { status: "trial", trial_ends_at: future };
  assert.equal(effectiveMaxUsers(account), TRIAL_MAX_USERS);
  assert.equal(effectiveMaxOrdersMonth(account), TRIAL_MAX_ORDERS_MONTH);
  assert.equal(accountAllowsBusinessWrites(account, now), true);
});

test("conta antiga em trial sem limites gravados não fica bloqueada", () => {
  const legacy = { status: "trial", trial_ends_at: future, reserved_users: 1 };
  assert.equal(effectiveMaxUsers(legacy), 3);
  assert.equal(effectiveMaxOrdersMonth(legacy), 100);
});

test("limites gravados na conta têm prioridade sobre o padrão do trial", () => {
  const account = { status: "trial", trial_ends_at: future, max_users: 5, max_orders_month: 250 };
  assert.equal(effectiveMaxUsers(account), 5);
  assert.equal(effectiveMaxOrdersMonth(account), 250);
});

test("trial vencido bloqueia escrita e reporta o motivo", () => {
  const account = { status: "trial", trial_ends_at: past };
  assert.equal(isTrialExpired(account, now), true);
  assert.equal(accountAllowsBusinessWrites(account, now), false);
  assert.equal(accountBlockReason(account, now), "trial_expired");
});

test("trial sem data de término é tratado como vencido", () => {
  assert.equal(isTrialExpired({ status: "trial" }, now), true);
  assert.equal(accountAllowsBusinessWrites({ status: "trial", trial_ends_at: "" }, now), false);
});

test("trial_ends_at_ts (Timestamp) também é aceito", () => {
  const account = { status: "trial", trial_ends_at_ts: { seconds: Math.floor(now.getTime() / 1000) + 3600 } };
  assert.equal(isTrialExpired(account, now), false);
});

test("assinatura ativa escreve; suspensa/cancelada não", () => {
  assert.equal(accountAllowsBusinessWrites({ status: "active" }, now), true);
  assert.equal(accountAllowsBusinessWrites({ status: "suspended" }, now), false);
  assert.equal(accountAllowsBusinessWrites({ status: "canceled" }, now), false);
  assert.equal(accountBlockReason({ status: "suspended" }, now), "inactive");
});

test("plano pago com limite 0 continua bloqueado (sem fallback de trial)", () => {
  const account = { status: "active", max_users: 0, max_orders_month: 0 };
  assert.equal(effectiveMaxUsers(account), 0);
  assert.equal(effectiveMaxOrdersMonth(account), 0);
});
