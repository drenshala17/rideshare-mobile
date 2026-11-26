import "server-only";

import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { getSql } from "./db";
import { profiliIm } from "./lejet";

export type Njoftim = {
  id: number;
  kerkesaId: number;
  llojiPergjigjes: string;
  createdAt: string;
  readAt: string | null;
  nisja: string;
  destinacioni: string;
};

function mapNjoftim(row: Record<string, unknown>): Njoftim {
  return {
    id: Number(row.id),
    kerkesaId: Number(row.kerkesa_id),
    llojiPergjigjes: String(row.lloji_pergjigjes),
    createdAt: String(row.created_at),
    readAt: row.read_at === null ? null : String(row.read_at),
    nisja: String(row.nisja),
    destinacioni: String(row.destinacioni),
  };
}

export async function lexoNjoftimet(): Promise<
  { status: 200; njoftimet: Njoftim[]; tePalexuara: number } |
  { status: 401 | 403 }
> {
  const profil = await profiliIm();
  if (!profil) return { status: 401 };
  if (profil.roli !== "udhetar") return { status: 403 };

  const sql = getSql();
  const rows = await sql`
    SELECT n.id, n.kerkesa_id, n.lloji_pergjigjes, n.created_at, n.read_at,
           u.nisja, u.destinacioni
    FROM njoftimet n
    JOIN kerkesat k ON k.id = n.kerkesa_id
    JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE n.marresi_id = ${profil.id}
    ORDER BY n.created_at DESC, n.id DESC
  `;
  const njoftimet = rows.map((row) => mapNjoftim(row));
  return {
    status: 200,
    njoftimet,
    tePalexuara: njoftimet.filter((njoftim) => njoftim.readAt === null).length,
  };
}

export async function hapNjoftimin(id: number): Promise<{
  kerkesaId: number;
  udhetimId: string;
  llojiPergjigjes: string;
  createdAt: string;
  readAt: string;
  nisja: string;
  destinacioni: string;
  status: string;
} | null> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId || !/^\d+$/.test(userId)) return null;

  const profil = await profiliIm();
  if (!profil || profil.roli !== "udhetar") return null;

  const sql = getSql();
  const rows = await sql`
    WITH visible_notification AS (
      SELECT n.id
      FROM njoftimet n
      JOIN kerkesat k ON k.id = n.kerkesa_id
      WHERE n.id = ${id}
        AND n.marresi_id = ${profil.id}
        AND k.udhetar_id = ${profil.id}
    ),
    marked_notification AS (
      UPDATE njoftimet n
      SET read_at = COALESCE(n.read_at, NOW())
      FROM visible_notification visible
      WHERE n.id = visible.id
      RETURNING n.kerkesa_id, n.lloji_pergjigjes, n.created_at, n.read_at
    )
    SELECT marked.kerkesa_id, k.udhetim_id, marked.lloji_pergjigjes, marked.created_at,
           marked.read_at, u.nisja, u.destinacioni, k.status
    FROM marked_notification marked
    JOIN kerkesat k ON k.id = marked.kerkesa_id
    JOIN udhetimet u ON u.id = k.udhetim_id
  `;
  if (!rows[0]) return null;

  const row = rows[0];
  return {
    kerkesaId: Number(row.kerkesa_id),
    udhetimId: String(row.udhetim_id),
    llojiPergjigjes: String(row.lloji_pergjigjes),
    createdAt: String(row.created_at),
    readAt: String(row.read_at),
    nisja: String(row.nisja),
    destinacioni: String(row.destinacioni),
    status: String(row.status),
  };
}
