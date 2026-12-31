import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

/**
 * Monitoramento de erro gratuito, sem serviço externo: erros não
 * tratados do navegador são registrados na coleção `clientErrors`,
 * que só o platform_admin lê (regras do Firestore). Proteções:
 * - só grava com usuário autenticado (as regras exigem uid = autor);
 * - no máximo MAX_PER_SESSION registros por sessão e sem repetir o
 *   mesmo erro, para um loop de render não virar loop de escrita;
 * - mensagem/stack truncados e sem e-mails ou tokens longos;
 * - só o caminho da página (sem query string, que pode ter dados).
 */
const MAX_PER_SESSION = 10;
const seen = new Set();
let sent = 0;
let installed = false;

function sanitize(text, maxLength) {
  return String(text || "")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/[A-Za-z0-9_-]{40,}/g, "[token]")
    .slice(0, maxLength);
}

export async function reportClientError(error, context = "") {
  try {
    const user = auth.currentUser;
    if (!user || sent >= MAX_PER_SESSION) return;
    const message = sanitize(error?.message || error || "Erro desconhecido", 500);
    const key = `${context}:${message}`;
    if (seen.has(key)) return;
    seen.add(key);
    sent += 1;
    await addDoc(collection(db, "clientErrors"), {
      uid: user.uid,
      message,
      stack: sanitize(error?.stack || "", 2000),
      context: sanitize(context, 120),
      path: sanitize(globalThis.location?.pathname || "", 200),
      user_agent: sanitize(globalThis.navigator?.userAgent || "", 300),
      created_date: new Date().toISOString(),
      created_at: serverTimestamp(),
    });
  } catch {
    // Monitoramento nunca pode quebrar o app nem gerar novo erro.
  }
}

export function installErrorMonitoring() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("error", (event) => {
    reportClientError(event.error || event.message, "window.onerror");
  });
  window.addEventListener("unhandledrejection", (event) => {
    reportClientError(event.reason, "unhandledrejection");
  });
}
