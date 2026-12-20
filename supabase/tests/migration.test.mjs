// Test de la migration sur un Postgres embarqué (PGlite), avec des stubs Supabase.
// npm run test:db
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFileSync } from "node:fs";

const db = new PGlite({ extensions: { pgcrypto } });
const root = new URL("..", import.meta.url).pathname;

// Stubs Supabase : schéma auth, rôles, schéma extensions.
await db.exec(`
  create schema auth;
  create schema extensions;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create role anon nologin; create role authenticated nologin;
  grant usage on schema public, auth, extensions to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);
await db.exec(readFileSync(`${root}/migrations/20261220000000_init.sql`, "utf8"));
await db.exec(`grant select, insert, update, delete on all tables in schema public to anon, authenticated;`);
await db.exec(readFileSync(`${root}/seed.sql`, "utf8"));

const ADMIN = "11111111-1111-1111-1111-111111111111";
const GUARD = "22222222-2222-2222-2222-222222222222";
await db.exec(`insert into auth.users values ('${ADMIN}'), ('${GUARD}');
  insert into public.staff values ('${ADMIN}', 'admin'), ('${GUARD}', 'security');`);

const as = async (role, sub, sql, params = []) => {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${sub ?? ""}', false); set role ${role};`);
  try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role;"); }
};
const check = (label, cond) => { console.log(cond ? "✓" : "✗", label); if (!cond) process.exitCode = 1; };
const fails = async (fn) => { try { await fn(); return false; } catch (e) { return e.message; } };

// 1. RSVP anonyme
const [{ submit_rsvp: guestId }] = await as("anon", null,
  `select public.submit_rsvp('Marie','Test','+237699000000','marie@example.com','fr',2,true,null,'Hâte !', array[2,3])`);
check("un invité anonyme peut répondre", !!guestId);
check("RLS : un anonyme ne lit aucun invité", (await as("anon", null, "select * from public.guests")).length === 0);
check("RLS : la sécurité ne lit pas les invités", (await as("authenticated", GUARD, "select * from public.guests")).length === 0);
check("l'admin lit les invités", (await as("authenticated", ADMIN, "select * from public.guests")).length === 3);
check("réponse en attente par défaut", (await as("authenticated", ADMIN, `select status from public.guests where id = $1`, [guestId]))[0].status === "pending");

// 2. Invitation refusée tant que non validée
check("pas d'invitation avant validation",
  String(await fails(() => as("authenticated", ADMIN, `select * from public.issue_invitation($1, 3)`, [guestId]))).includes("guest_not_approved"));
await as("authenticated", ADMIN, `update public.guests set status = 'approved' where id = $1`, [guestId]);
check("jour 3 : place obligatoire",
  String(await fails(() => as("authenticated", ADMIN, `select * from public.issue_invitation($1, 3)`, [guestId]))).includes("seat_required"));

// 3. Placement
const [table] = await as("authenticated", ADMIN, `select id, capacity from public.venue_tables where label = 'Dschang'`);
check("place hors table refusée", String(await fails(() => as("authenticated", ADMIN,
  `insert into public.seat_assignments values ($1, 3, $2, 99)`, [guestId, table.id]))).includes("seat_out_of_range"));
await as("authenticated", ADMIN, `insert into public.seat_assignments values ($1, 3, $2, 4)`, [guestId, table.id]);

// 4. Émission + lecture publique
const [inv] = await as("authenticated", ADMIN, `select * from public.issue_invitation($1, 3)`, [guestId]);
check("jeton opaque d'au moins 32 caractères", inv.token.length >= 32 && /^[A-Za-z0-9_-]+$/.test(inv.token));
check("la sécurité ne peut pas émettre", String(await fails(() => as("authenticated", GUARD, `select * from public.issue_invitation($1, 3)`, [guestId]))).includes("forbidden"));
const [view] = await as("anon", null, `select * from public.get_invitation($1)`, [inv.token]);
check("lecture publique par jeton exact", view.guest_name === "Marie Test" && view.table_label === "Dschang" && view.seat_number === 4);
check("un faux jeton ne révèle rien", (await as("anon", null, `select * from public.get_invitation('nope')`)).length === 0);

// 5. Scan
const [{ h }] = (await db.query(`select encode(extensions.digest($1, 'sha256'), 'hex') as h`, [inv.token])).rows;
check("un anonyme ne peut pas scanner", !!(await fails(() => as("anon", null, `select * from public.redeem_invitation($1, 3)`, [h]))));
const first = (await as("authenticated", GUARD, `select * from public.redeem_invitation($1, 3)`, [h]))[0];
check("premier scan : accès accordé avec la place", first.outcome === "ok" && first.table_label === "Dschang" && first.seat_number === 4 && first.party_size === 2);
check("second scan : doublon", (await as("authenticated", GUARD, `select * from public.redeem_invitation($1, 3)`, [h]))[0].outcome === "duplicate");
check("mauvais jour", (await as("authenticated", GUARD, `select * from public.redeem_invitation($1, 2)`, [h]))[0].outcome === "wrong_day");
check("jeton inconnu", (await as("authenticated", GUARD, `select * from public.redeem_invitation(repeat('0',64), 3)`))[0].outcome === "unknown");
const roster = await as("authenticated", GUARD, `select * from public.day_roster(3)`);
check("liste du jour : empreinte seule, déjà scannée", roster.length === 1 && roster[0].token_hash === h && roster[0].redeemed && !("token" in roster[0]));

// 6. Réémission : l'ancienne invitation est annulée
const [inv2] = await as("authenticated", ADMIN, `select * from public.issue_invitation($1, 3)`, [guestId]);
check("réémission : ancienne invitation annulée", (await as("anon", null, `select revoked from public.get_invitation($1)`, [inv.token]))[0].revoked === true && inv2.token !== inv.token);
const [{ h: h2 }] = (await db.query(`select encode(extensions.digest($1, 'sha256'), 'hex') as h`, [inv2.token])).rows;
check("ancienne invitation scannée : annulée", (await as("authenticated", GUARD, `select * from public.redeem_invitation($1, 3)`, [h]))[0].outcome === "revoked");
check("nouvelle invitation : accès accordé", (await as("authenticated", GUARD, `select * from public.redeem_invitation($1, 3)`, [h2]))[0].outcome === "ok");
check("staff_role() renvoie le rôle", (await as("authenticated", GUARD, `select public.staff_role() as r`))[0].r === "security");
