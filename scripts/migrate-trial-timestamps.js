import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "../server/firebaseAdmin.js";

// Dry-run by default. Apply only with: npm run migrate:trial-timestamps -- --apply
const apply = process.argv.includes("--apply");
const accounts = await adminDb.collection("companyAccounts").where("status", "==", "trial").get();
const batchLimit = 450;
let batch = adminDb.batch();
let queued = 0;
let migrated = 0;
let skipped = 0;

for (const snapshot of accounts.docs) {
  const data = snapshot.data();
  if (data.trial_ends_at_timestamp?.toDate) {
    skipped += 1;
    continue;
  }

  const legacyValue = data.trial_ends_at;
  const endDate = legacyValue?.toDate
    ? legacyValue.toDate()
    : new Date(legacyValue || "");
  if (!(endDate instanceof Date) || Number.isNaN(endDate.getTime())) {
    console.warn(`Ignorado: ${snapshot.id} não possui uma data de teste válida.`);
    skipped += 1;
    continue;
  }

  if (apply) {
    batch.update(snapshot.ref, {
      trial_ends_at_timestamp: Timestamp.fromDate(endDate),
    });
    queued += 1;
    if (queued >= batchLimit) {
      await batch.commit();
      migrated += queued;
      batch = adminDb.batch();
      queued = 0;
    }
  } else {
    console.log(`Prévia: ${snapshot.id} → ${endDate.toISOString()}`);
    migrated += 1;
  }
}

if (apply && queued) {
  await batch.commit();
  migrated += queued;
}

console.log(JSON.stringify({
  mode: apply ? "apply" : "dry-run",
  trialAccountsFound: accounts.size,
  timestampsPreparedOrWritten: migrated,
  skipped,
}, null, 2));
