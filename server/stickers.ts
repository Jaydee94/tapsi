import type pg from 'pg'

export interface Sticker {
  id: string
  /** Welches Bild, zum Beispiel `grill-2` oder `animal-cat-a` */
  art: string
  /** Seite, Ort und Drehung vom früheren freien Aufkleben, heute ungenutzt. `null`: nicht aufgeklebt */
  page: number | null
  /** Mitte des Stickers in Prozent der Seite */
  x: number
  y: number
  /** Drehung in Grad */
  turn: number
  /** Zauberstaub: über 0 so viel gebracht und damit weg, unter 0 so viel gekostet */
  dust: number
}

/** Schützt die Datenbank. Jede Runde bringt drei, das reicht für über 3000 Runden. */
const MAX_STICKERS = 10_000

const isNumber = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && v >= min && v <= max

export function parseSticker(body: string): Sticker | undefined {
  try {
    // Ältere, noch offene Seiten kennen keinen Staub
    const { id, art, page, x, y, turn, dust = 0 } = JSON.parse(body)
    if (typeof id !== 'string' || !/^[a-z0-9]{12}$/.test(id) || typeof art !== 'string' || !/^[a-z0-9-]{1,40}$/.test(art)) return undefined
    if (page !== null && !(Number.isInteger(page) && isNumber(page, 0, 20))) return undefined
    if (!(Number.isInteger(dust) && isNumber(dust, -100, 100))) return undefined
    if (isNumber(x, 0, 100) && isNumber(y, 0, 100) && isNumber(turn, 0, 360)) return { id, art, page, x, y, turn, dust }
  } catch {
    // kein JSON-Objekt
  }
  return undefined
}

export const STICKER_TABLE = `create table if not exists stickers (
  id text primary key,
  art text not null,
  page smallint,
  x real not null,
  y real not null,
  turn real not null,
  changed timestamptz not null default clock_timestamp());
  alter table stickers add column if not exists dust smallint not null default 0`

/** Zuletzt bewegte kommen zum Schluss und liegen damit oben. */
export const allStickers = async (pool: pg.Pool): Promise<Sticker[]> =>
  (await pool.query('select id, art, page, x, y, turn, dust from stickers order by changed')).rows

/** Staub bleibt, wie er zuerst kam: Sonst holte ein zweites Gerät einen verwandelten Sticker zurück. */
export const saveSticker = (pool: pg.Pool, { id, art, page, x, y, turn, dust }: Sticker) =>
  pool.query(
    `insert into stickers (id, art, page, x, y, turn, dust)
     select $1, $2, $3, $4, $5, $6, $7 where exists (select from stickers where id = $1) or (select count(*) from stickers) < ${MAX_STICKERS}
     on conflict (id) do update set page = $3, x = $4, y = $5, turn = $6, dust = case when stickers.dust = 0 then $7 else stickers.dust end, changed = clock_timestamp()`,
    [id, art, page, x, y, turn, dust],
  )
