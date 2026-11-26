import Link from "next/link";
import { notFound } from "next/navigation";
import { hapNjoftimin } from "@/lib/njoftimet";

export const dynamic = "force-dynamic";

export default async function Njoftimi({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: value } = await params;
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const njoftim = await hapNjoftimin(id);
  if (!njoftim) notFound();

  return (
    <main className="detail-page">
      <section className="detail-shell">
        <Link href="/panel" className="back-link">
          <span aria-hidden="true">←</span> Kthehu te paneli
        </Link>
        <span className="status-badge available">{njoftim.llojiPergjigjes}</span>
        <h1>Kërkesa #{njoftim.kerkesaId}</h1>
        <div className="detail-info">
          <p><strong>Udhëtimi</strong><span>{njoftim.nisja} → {njoftim.destinacioni}</span></p>
          <p><strong>Statusi i kërkesës</strong><span>{njoftim.status}</span></p>
          <p><strong>Njoftimi u lexua</strong><span>{new Date(njoftim.readAt).toLocaleString("sq-AL")}</span></p>
        </div>
        <Link className="primary-button" href={`/udhetimi/${encodeURIComponent(njoftim.udhetimId)}`}>
          Shiko udhëtimin
        </Link>
      </section>
    </main>
  );
}
