/**
 * Stand-in for the Supabase client in the public demo build.
 *
 * vite.config.ts swaps it in for "@/integrations/supabase/client" when VITE_DEMO=1.
 * It covers the calls the pages make and keeps everything in this browser tab
 * (sessionStorage), so visitors can try every flow without a database.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { createMember, createSeed, type DemoState, type DemoUser, type Row } from "./seed";

const STORAGE_KEY = "kopita-demo";

let state: DemoState | undefined;

function load(): DemoState {
  if (state) return state;
  if (typeof window !== "undefined") {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) return (state = JSON.parse(saved) as DemoState);
    } catch {
      // Storage can be blocked or damaged; the demo then lives in memory.
    }
  }
  return (state = createSeed());
}

function save() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Same as above: keep going in memory.
  }
}

const newId = () => `demo-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// ─── Tables ──────────────────────────────────────────────────────────────────

const PRIMARY_KEY: Record<string, string> = {
  referensi_wilayah: "kode_wilayah",
  referensi_koperasi_wilayah: "koperasi_ref",
  profil_koperasi: "koperasi_ref",
  anggota_koperasi: "anggota_ref",
  pengurus_koperasi: "pengurus_ref",
  simpanan_anggota: "simpanan_ref",
  referensi_dokumen_koperasi: "jenis_dokumen_ref",
  voting_polling: "voting_id",
  voting_opsi: "opsi_id",
  voting_jawaban: "jawaban_id",
  event_koperasi: "event_id",
  event_peserta: "peserta_id",
  forum_post: "post_id",
  forum_komentar: "komentar_id",
  gamifikasi_badge: "badge_id",
  reward_katalog: "reward_id",
  reward_penukaran: "penukaran_id",
  anggota_poin_log: "poin_log_id",
};

/** Embeds that point from many rows to one, such as a comment's author. */
const TO_ONE = new Set([
  "referensi_koperasi_wilayah>referensi_wilayah",
  "dokumen_koperasi>referensi_dokumen_koperasi",
  "forum_post>anggota_koperasi",
  "forum_post>pengurus_koperasi",
  "forum_komentar>anggota_koperasi",
  "forum_komentar>pengurus_koperasi",
  "reward_penukaran>reward_katalog",
  "simpanan_anggota>anggota_koperasi",
  "anggota_badge>gamifikasi_badge",
]);

/** "*, a(b, c(count))" → [["a", "b, c(count)"]] */
function parseEmbeds(select: string): [table: string, inner: string][] {
  const embeds: [string, string][] = [];
  let depth = 0;
  let part = "";
  for (const ch of `${select},`) {
    if (ch === "," && depth === 0) {
      const open = part.indexOf("(");
      if (open > 0)
        embeds.push([part.slice(0, open).trim(), part.slice(open + 1, part.lastIndexOf(")"))]);
      part = "";
      continue;
    }
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    part += ch;
  }
  return embeds;
}

function embed(table: string, row: Row, select: string): Row {
  const result = { ...row };
  for (const [other, inner] of parseEmbeds(select)) {
    const rows = load().tables[other] ?? [];
    if (TO_ONE.has(`${table}>${other}`)) {
      const key = PRIMARY_KEY[other];
      const match = row[key] == null ? undefined : rows.find((r) => r[key] === row[key]);
      result[other] = match ? embed(other, match, inner) : null;
    } else {
      const key = PRIMARY_KEY[table];
      const children = rows.filter((r) => r[key] === row[key]);
      result[other] =
        inner.trim() === "count"
          ? [{ count: children.length }]
          : children.map((r) => embed(other, r, inner));
    }
  }
  return result;
}

type Result = { data: unknown; error: Error | null; count: number | null };
type Action =
  | { type: "select" }
  | { type: "insert"; rows: Row[] }
  | { type: "update"; values: Row }
  | { type: "delete" };

class DemoQuery implements PromiseLike<Result> {
  private action: Action = { type: "select" };
  private columns = "*";
  private filters: ((row: Row) => boolean)[] = [];
  private sort?: { column: string; ascending: boolean };
  private max?: number;
  private one = false;
  private head = false;

  constructor(private table: string) {}

  select(columns = "*", options?: { head?: boolean }) {
    this.columns = columns;
    this.head = options?.head ?? false;
    return this;
  }
  insert(rows: Row | Row[]) {
    this.action = { type: "insert", rows: Array.isArray(rows) ? rows : [rows] };
    return this;
  }
  update(values: Row) {
    this.action = { type: "update", values };
    return this;
  }
  delete() {
    this.action = { type: "delete" };
    return this;
  }
  eq(column: string, value: unknown) {
    this.filters.push((r) => r[column] === value);
    return this;
  }
  in(column: string, values: readonly unknown[]) {
    this.filters.push((r) => values.includes(r[column]));
    return this;
  }
  gte(column: string, value: string | number) {
    this.filters.push((r) => r[column] != null && (r[column] as string | number) >= value);
    return this;
  }
  /** Handles the "a.eq.x,b.is.null" form that the reward catalogue uses. */
  or(expression: string) {
    const tests = expression.split(",").map((part) => {
      const [column, operator, ...rest] = part.split(".");
      const value = rest.join(".");
      return (r: Row) => (operator === "is" ? r[column] == null : r[column] === value);
    });
    this.filters.push((r) => tests.some((test) => test(r)));
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.sort = { column, ascending: options?.ascending ?? true };
    return this;
  }
  limit(count: number) {
    this.max = count;
    return this;
  }
  maybeSingle() {
    this.one = true;
    return this;
  }

  private run(): Result {
    const { tables } = load();
    const rows = (tables[this.table] ??= []);
    const matches = (r: Row) => this.filters.every((test) => test(r));

    if (this.action.type === "insert") {
      const key = PRIMARY_KEY[this.table] ?? "id";
      for (const row of this.action.rows) {
        rows.push({ [key]: newId(), dibuat_pada: new Date().toISOString(), ...row });
      }
      save();
      return { data: null, error: null, count: null };
    }
    if (this.action.type === "update") {
      for (const row of rows.filter(matches)) Object.assign(row, this.action.values);
      save();
      return { data: null, error: null, count: null };
    }
    if (this.action.type === "delete") {
      tables[this.table] = rows.filter((r) => !matches(r));
      save();
      return { data: null, error: null, count: null };
    }

    let found = rows.filter(matches);
    const count = found.length;
    if (this.head) return { data: null, error: null, count };
    if (this.sort) {
      const { column, ascending } = this.sort;
      const value = (r: Row) => (r[column] ?? "") as string | number;
      found = [...found].sort((a, b) => {
        const order = value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0;
        return ascending ? order : -order;
      });
    }
    if (this.max !== undefined) found = found.slice(0, this.max);
    const data = found.map((r) => embed(this.table, r, this.columns));
    return { data: this.one ? (data[0] ?? null) : data, error: null, count };
  }

  then<A = Result, B = never>(
    onDone?: ((value: Result) => A | PromiseLike<A>) | null,
    onError?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): Promise<A | B> {
    return Promise.resolve()
      .then(() => this.run())
      .then(onDone, onError);
  }
}

// ─── Accounts ────────────────────────────────────────────────────────────────

type Listener = (event: string, session: unknown) => void;
const listeners = new Set<Listener>();

const toUser = (u: DemoUser) => ({
  id: u.id,
  email: u.email,
  user_metadata: { full_name: u.full_name },
});

function currentSession() {
  const { users, currentUserId } = load();
  const user = users.find((u) => u.id === currentUserId);
  return user ? { access_token: "", user: toUser(user) } : null;
}

function setCurrentUser(id: string | null) {
  load().currentUserId = id;
  save();
  const session = currentSession();
  listeners.forEach((listener) => listener(session ? "SIGNED_IN" : "SIGNED_OUT", session));
}

function findUser(identifier: string) {
  const needle = identifier.trim().toLowerCase();
  const { users, tables } = load();
  return users.find((u) => {
    if (u.email.toLowerCase() === needle || u.full_name.toLowerCase() === needle) return true;
    return tables.anggota_koperasi.some((a) => a.user_id === u.id && a.nik === needle);
  });
}

const auth = {
  async getSession() {
    return { data: { session: currentSession() }, error: null };
  },
  async getUser() {
    const user = currentSession()?.user ?? null;
    return { data: { user }, error: user ? null : new Error("Belum masuk") };
  },
  onAuthStateChange(listener: Listener) {
    listeners.add(listener);
    return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } };
  },
  /** Any password works: the demo never stores or checks one. */
  async signInWithPassword({ email }: { email: string }) {
    const user = findUser(email);
    if (!user) return { data: {}, error: new Error("Akun demo tidak ditemukan.") };
    setCurrentUser(user.id);
    return { data: {}, error: null };
  },
  async signUp({
    email,
    options,
  }: {
    email: string;
    options?: { data?: Record<string, unknown> };
  }) {
    if (findUser(email)) return { data: {}, error: new Error("Email ini sudah dipakai di demo.") };
    const meta = options?.data ?? {};
    const user: DemoUser = {
      id: newId(),
      email,
      full_name: String(meta.full_name ?? "Anggota Demo"),
    };
    load().users.push(user);
    load().tables.anggota_koperasi.push(createMember(user.id, meta));
    setCurrentUser(user.id);
    return { data: {}, error: null };
  },
  async signOut() {
    setCurrentUser(null);
    return { error: null };
  },
  async resetPasswordForEmail() {
    return {
      data: null,
      error: new Error(
        "Akun ditemukan. Ini demo, jadi email tidak dikirim. Masuk saja dengan password apa pun.",
      ),
    };
  },
};

const channel = {
  on: () => channel,
  subscribe: () => channel,
};

const demoClient = {
  auth,
  from: (table: string) => new DemoQuery(table),
  async rpc(name: string, args: Record<string, string>) {
    if (name === "get_email_by_identifier") {
      return { data: findUser(args.p_identifier)?.email ?? null, error: null };
    }
    if (name === "check_nik_terdaftar") {
      return {
        data: load().tables.anggota_koperasi.some((a) => a.nik === args.p_nik),
        error: null,
      };
    }
    return { data: null, error: new Error(`Fungsi ${name} tidak ada di demo.`) };
  },
  channel: () => channel,
  removeChannel: () => {},
};

export const supabase = demoClient as unknown as SupabaseClient<Database>;

/** Drops everything the visitor changed and signs them out. */
export function resetDemo() {
  state = createSeed();
  setCurrentUser(null);
}
