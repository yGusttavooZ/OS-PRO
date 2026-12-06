import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "../../server/firebaseAdmin.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const clean = (value, max = 160) => String(value ?? "").trim().slice(0, max);

function send(res, status, payload) {
  return res.status(status).json(payload);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Método não permitido." });
  }

  try {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) return send(res, 401, { error: "Sessão não autenticada." });

    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email || decoded.email_verified !== true) {
      return send(res, 403, { error: "Confirme seu e-mail antes de cadastrar a empresa." });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const name = clean(body.name, 120);
    if (!name) return send(res, 400, { error: "Informe o nome da empresa." });

    const now = new Date();
    const trialEnd = new Date(now.getTime() + 7 * DAY_MS);
    const companyRef = adminDb.collection("companies").doc();
    const memberRef = companyRef.collection("members").doc(decoded.uid);
    const accountRef = adminDb.collection("companyAccounts").doc(companyRef.id);
    const membershipRef = adminDb.collection("memberships").doc(decoded.uid);
    const userRef = adminDb.collection("users").doc(decoded.uid);
    const counterRef = companyRef.collection("counters").doc("doc");

    await adminDb.runTransaction(async (transaction) => {
      const [profileSnap, membershipSnap, memberSnap] = await Promise.all([
        transaction.get(userRef),
        transaction.get(membershipRef),
        transaction.get(memberRef),
      ]);
      if (profileSnap.exists && profileSnap.data()?.company_id) {
        throw new Error("Esta conta já está vinculada a uma empresa.");
      }
      if ((membershipSnap.exists && membershipSnap.data()?.status === "active")
        || (memberSnap.exists && memberSnap.data()?.status === "active")) {
        throw new Error("Esta conta já possui um vínculo de empresa ativo.");
      }

      const fullName = clean(body.full_name || profileSnap.data()?.full_name || decoded.name || "", 120);
      const company = {
        name,
        legal_name: name,
        trade_name: name,
        document: clean(body.document, 24),
        phone: clean(body.phone, 24),
        whatsapp: clean(body.phone, 24),
        email: clean(body.email || decoded.email, 160).toLowerCase(),
        city: clean(body.city, 100),
        state: clean(body.state, 2).toUpperCase(),
        tech_responsible: clean(body.tech_responsible || fullName, 120),
        owner_uid: decoded.uid,
        owner_email: decoded.email.toLowerCase(),
        company_id: companyRef.id,
        warranty_terms: "A garantia cobre exclusivamente os serviços executados e as peças substituídas nesta ordem de serviço, pelo prazo indicado acima, contado da data de entrega do equipamento. Não estão cobertos danos por mau uso, quedas, oxidação, sobrecarga elétrica, violação por terceiros, vírus e arquivos pessoais. Os dados armazenados no equipamento são de responsabilidade do cliente, sendo recomendado backup prévio. Equipamentos não retirados em até 90 dias após a comunicação de conclusão poderão ser considerados abandonados, conforme o artigo 1.275 do Código Civil.",
        warranty_days: 90,
        doc_start_number: 1,
        plan: "initial",
        created_at: FieldValue.serverTimestamp(),
        updated_at: FieldValue.serverTimestamp(),
      };

      transaction.create(companyRef, company);
      transaction.create(memberRef, {
        uid: decoded.uid,
        email: decoded.email.toLowerCase(),
        name: fullName || decoded.email,
        role: "admin",
        status: "active",
        created_at: FieldValue.serverTimestamp(),
      });
      transaction.set(membershipRef, {
        uid: decoded.uid,
        user_id: decoded.uid,
        user_email: decoded.email.toLowerCase(),
        user_name: fullName || decoded.email,
        company_id: companyRef.id,
        company_name: name,
        role: "admin",
        status: "active",
        created_date: now.toISOString(),
        created_at: FieldValue.serverTimestamp(),
      });
      transaction.create(accountRef, {
        company_id: companyRef.id,
        company_name: name,
        status: "trial",
        plan_id: "",
        plan_name: "Período de teste",
        price: 0,
        trial_ends_at: trialEnd.toISOString(),
        trial_ends_at_timestamp: Timestamp.fromDate(trialEnd),
        contact_email: decoded.email.toLowerCase(),
        reserved_users: 1,
        created_at: FieldValue.serverTimestamp(),
      });
      transaction.create(counterRef, {
        key: "doc",
        value: 1,
        updated_at: FieldValue.serverTimestamp(),
      });
      transaction.set(userRef, {
        uid: decoded.uid,
        email: decoded.email.toLowerCase(),
        full_name: fullName,
        company_id: companyRef.id,
        company_name: name,
        company_role: "admin",
        created_at: profileSnap.exists ? profileSnap.data()?.created_at || FieldValue.serverTimestamp() : FieldValue.serverTimestamp(),
        updated_at: FieldValue.serverTimestamp(),
      }, { merge: true });
    });

    return send(res, 201, {
      success: true,
      companyId: companyRef.id,
      trialEndsAt: trialEnd.toISOString(),
    });
  } catch (error) {
    const message = error?.message || "Não foi possível cadastrar a empresa.";
    if (message.includes("já está vinculada") || message.includes("vínculo de empresa ativo")) {
      return send(res, 409, { error: message });
    }
    console.error("Falha ao criar empresa:", error);
    return send(res, 500, { error: "Não foi possível concluir o cadastro da empresa." });
  }
}
