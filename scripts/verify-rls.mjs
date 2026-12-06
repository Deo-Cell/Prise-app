#!/usr/bin/env node
// 013 FR-013 — Preuve RLS à deux comptes : un utilisateur B authentifié ne lit ni ne modifie les lignes d'un
// utilisateur A sur user_stats, user_settings, atelier_progress et prises (4 tables × 4 opérations = 16 vérifications).
//
// Identifiants passés en variables d'environnement, jamais écrits dans un fichier versionné :
//   SUPABASE_URL, SUPABASE_ANON_KEY (ou EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY)
//   + soit SUPABASE_SERVICE_ROLE_KEY (deux comptes jetables créés puis supprimés),
//   + soit RLS_A_EMAIL, RLS_A_PASSWORD, RLS_B_EMAIL, RLS_B_PASSWORD (deux comptes de test dédiés).
// Code de sortie : 0 tout OK, 1 au moins un échec, 2 configuration absente.
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const env = process.env;
const url = env.SUPABASE_URL ?? env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = env.SUPABASE_ANON_KEY ?? env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const given = env.RLS_A_EMAIL && env.RLS_A_PASSWORD && env.RLS_B_EMAIL && env.RLS_B_PASSWORD;

if (!url || !anonKey || (!serviceKey && !given)) {
  console.error(
    'Usage : SUPABASE_URL=… SUPABASE_ANON_KEY=… (SUPABASE_SERVICE_ROLE_KEY=… | RLS_A_EMAIL=… RLS_A_PASSWORD=… RLS_B_EMAIL=… RLS_B_PASSWORD=…) node scripts/verify-rls.mjs',
  );
  process.exit(2);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const admin = serviceKey ? createClient(url, serviceKey, opts) : null;
const results = [];
const check = (label, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? '✓ OK   ' : '✗ ÉCHEC'} ${label}${detail ? ` — ${detail}` : ''}`);
};

async function signIn(label) {
  let email = env[`RLS_${label}_EMAIL`];
  let password = env[`RLS_${label}_PASSWORD`];
  let created = false;
  if (!given) {
    email = `rls-${label.toLowerCase()}-${randomUUID()}@example.com`;
    password = `${randomUUID()}Aa1!`;
    const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw new Error(`création du compte ${label} : ${error.message}`);
    created = true;
  }
  const client = createClient(url, anonKey, opts);
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`connexion du compte ${label} : ${error.message}`);
  return { label, client, uid: data.user.id, created };
}

const today = new Date().toISOString().slice(0, 10);
const PRISE_ID = randomUUID();
// Lignes de A, écrites par A lui-même (prouve aussi que l'écriture de ses propres lignes est permise).
const TABLES = {
  user_stats: {
    key: 'user_id',
    row: (uid) => ({ user_id: uid, streak_days: 3, analysed_minutes: 12, tics_change_pct: null, done_dates: [today] }),
    patch: { streak_days: 999 },
    field: 'streak_days',
  },
  user_settings: {
    key: 'user_id',
    row: (uid) => ({ user_id: uid, duration_sec: 120, level: 3, haptic_coach: true, face_id_lock: false }),
    patch: { level: 1 },
    field: 'level',
  },
  atelier_progress: {
    key: 'user_id',
    row: (uid) => ({
      user_id: uid,
      done: { souffle: 1, silence: 0, structure: 0, rythme: 0, intonation: 0, impro: 0 },
      unlocked: ['souffle', 'silence', 'structure', 'rythme'],
      selected: 'souffle',
    }),
    patch: { selected: 'impro' },
    field: 'selected',
  },
  prises: {
    key: 'id',
    row: (uid) => ({ id: PRISE_ID, user_id: uid, date: today, topic: 'Preuve RLS', score: 50, seed: 1 }),
    patch: { score: 0 },
    field: 'score',
  },
};

async function ownRow(account, table) {
  const { data, error } = await account.client.from(table).select('*').eq('user_id', account.uid);
  if (error) throw new Error(`${table} : lecture par ${account.label} : ${error.message}`);
  return data;
}

async function main() {
  const a = await signIn('A');
  const b = await signIn('B');
  console.log(`Comptes : A=${a.uid.slice(0, 8)}…  B=${b.uid.slice(0, 8)}…\n`);

  try {
    for (const [table, spec] of Object.entries(TABLES)) {
      const row = spec.row(a.uid);
      const { error: seedError } = await a.client.from(table).upsert(row);
      if (seedError) throw new Error(`${table} : écriture par A refusée : ${seedError.message}`);
      const original = (await ownRow(a, table))[0]?.[spec.field];

      const read = await b.client.from(table).select('*').eq('user_id', a.uid);
      check(`${table} : B ne lit pas les lignes de A`, !read.error && read.data.length === 0, read.error?.message ?? `${read.data.length} ligne(s)`);

      const upd = await b.client.from(table).update(spec.patch).eq('user_id', a.uid).select();
      const afterUpd = (await ownRow(a, table))[0]?.[spec.field];
      check(
        `${table} : B ne modifie pas les lignes de A`,
        (upd.error || upd.data.length === 0) && afterUpd === original,
        upd.error?.message ?? `${upd.data?.length ?? 0} ligne(s) touchée(s)`,
      );

      const del = await b.client.from(table).delete().eq('user_id', a.uid).select();
      const afterDel = await ownRow(a, table);
      check(
        `${table} : B ne supprime pas les lignes de A`,
        (del.error || del.data.length === 0) && afterDel.length > 0,
        del.error?.message ?? `${del.data?.length ?? 0} ligne(s) supprimée(s)`,
      );

      const forged = { ...row, ...(spec.key === 'id' ? { id: randomUUID() } : {}) };
      const ins = await b.client.from(table).insert(forged).select();
      const afterIns = await ownRow(a, table);
      check(
        `${table} : B n'insère pas au nom de A`,
        !!ins.error && afterIns.length === afterDel.length,
        ins.error ? `refus ${ins.error.code ?? ''} ${ins.error.message}`.trim() : 'insertion acceptée',
      );
    }

    const anon = createClient(url, anonKey, opts);
    const anonRead = await anon.from('prises').select('id').eq('user_id', a.uid);
    console.log(`\n(info) client anonyme : ${anonRead.error ? `refus ${anonRead.error.message}` : `${anonRead.data.length} ligne(s) lue(s)`}`);
  } finally {
    await cleanup(a, b);
  }

  const failed = results.filter((ok) => !ok).length;
  console.log(`\n${results.length - failed}/${results.length} vérifications OK`);
  process.exit(failed ? 1 : 0);
}

// Comptes jetables : suppression par la RPC delete_own_account (cascade vérifiée) ; repli admin si la migration manque.
async function cleanup(...accounts) {
  for (const acc of accounts) {
    if (!acc.created) {
      if (acc.label === 'A') await acc.client.from('prises').delete().eq('id', PRISE_ID);
      continue;
    }
    const { error } = await acc.client.rpc('delete_own_account');
    if (error) {
      console.log(`(info) delete_own_account indisponible pour ${acc.label} (${error.message}) ⇒ suppression admin`);
      await admin.auth.admin.deleteUser(acc.uid);
      continue;
    }
    const left = await Promise.all(Object.keys(TABLES).map((t) => admin.from(t).select('user_id', { count: 'exact', head: true }).eq('user_id', acc.uid)));
    const rows = left.reduce((n, r) => n + (r.count ?? 0), 0);
    console.log(`(info) compte ${acc.label} supprimé par delete_own_account ; lignes restantes : ${rows}`);
  }
}

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
