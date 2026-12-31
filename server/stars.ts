import pg from 'pg'
import { allStickers, saveSticker, STICKER_TABLE, type Sticker } from './stickers.ts'

export const MAX_STARS = 3

export interface Round {
  game: string
  age: number
  level: number
}

const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

export function parseRound(body: string): Round | undefined {
  try {
    const { game, age, level } = JSON.parse(body)
    if (typeof game === 'string' && /^[a-z-]{1,32}$/.test(game) && isInt(age, 3, 6) && isInt(level, 1, 20)) {
      return { game, age, level }
    }
  } catch {
    // kein JSON-Objekt
  }
  return undefined
}

/** Verbindung kommt aus den üblichen PG-Variablen (PGHOST, PGUSER, PGPASSWORD, PGDATABASE). */
export function createStore() {
  // Ohne Grenzen hinge die Anfrage, wenn die Datenbank zwar verbunden ist, aber nicht mehr antwortet
  const pool = new pg.Pool({ connectionTimeoutMillis: 3000, query_timeout: 5000 })
  pool.on('error', (e) => console.error('Postgres:', e.message))

  // Erst bei der ersten Anfrage anlegen und bei Fehlern erneut versuchen: Postgres darf später starten als Tapsi.
  let schema: Promise<unknown> | undefined
  const ready = () =>
    (schema ??= pool
      .query(
        // Legen zwei zugleich an, scheitert sonst einer
        `select pg_advisory_xact_lock(1);
        create table if not exists stars (
          game text not null,
          age smallint not null,
          level smallint not null,
          count smallint not null,
          primary key (game, age, level));
        ${STICKER_TABLE}`,
      )
      .catch((e: unknown) => {
        schema = undefined
        throw e
      }))

  return {
    /** Sterne als { "memory.3.1": 2 } */
    async all(): Promise<Record<string, number>> {
      await ready()
      const { rows } = await pool.query('select game, age, level, count from stars')
      return Object.fromEntries(rows.map((r) => [`${r.game}.${r.age}.${r.level}`, r.count]))
    },
    async add({ game, age, level }: Round): Promise<void> {
      await ready()
      await pool.query(
        `insert into stars values ($1, $2, $3, 1)
         on conflict (game, age, level) do update set count = least(stars.count + 1, $4)`,
        [game, age, level, MAX_STARS],
      )
    },
    async stickers(): Promise<Sticker[]> {
      await ready()
      return allStickers(pool)
    },
    async saveSticker(sticker: Sticker): Promise<void> {
      await ready()
      await saveSticker(pool, sticker)
    },
    close: () => pool.end(),
  }
}
