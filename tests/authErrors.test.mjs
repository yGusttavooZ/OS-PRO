import assert from "node:assert/strict";
import { test } from "node:test";
import { friendlyAuthError } from "../src/lib/authErrors.js";

test("credencial inválida não revela se o e-mail existe", () => {
  const a = friendlyAuthError({ code: "auth/invalid-credential" });
  const b = friendlyAuthError({ code: "auth/user-not-found" });
  const c = friendlyAuthError({ code: "auth/wrong-password" });
  assert.equal(a, b);
  assert.equal(b, c);
  assert.match(a, /E-mail ou senha inválidos/);
});

test("erros comuns viram mensagens em português", () => {
  assert.match(friendlyAuthError({ code: "auth/too-many-requests" }), /Muitas tentativas/);
  assert.match(friendlyAuthError({ code: "auth/network-request-failed" }), /Sem conexão/);
  assert.match(friendlyAuthError({ code: "auth/popup-closed-by-user" }), /janela do Google/);
  assert.match(friendlyAuthError({ code: "auth/user-disabled" }), /desativada/);
});

test("código desconhecido usa o fallback, nunca a mensagem crua", () => {
  const msg = friendlyAuthError({ code: "auth/unknown", message: "Firebase: Error (auth/unknown)." });
  assert.equal(msg, "Não foi possível entrar. Tente de novo.");
  assert.equal(friendlyAuthError(null, "Falhou."), "Falhou.");
});
