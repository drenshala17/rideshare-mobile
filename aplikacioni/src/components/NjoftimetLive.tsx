"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Njoftim } from "@/lib/njoftimet";

type NjoftimetResponse = {
  njoftimet: Njoftim[];
  tePalexuara: number;
};

function mesazhGabimi(response: Response, fallback: string) {
  return response
    .json()
    .then((body: { error?: string }) => body.error ?? fallback)
    .catch(() => fallback);
}

export function NjoftimetUdhetar() {
  const [data, setData] = useState<NjoftimetResponse | null>(null);
  const [toasts, setToasts] = useState<Njoftim[]>([]);
  const [gabim, setGabim] = useState("");
  const [poRilidhemi, setPoRilidhemi] = useState(false);
  const [online, setOnline] = useState(false);
  const inFlight = useRef(false);
  const initialized = useRef(false);
  const notifyFirstSync = useRef(false);
  const seenIds = useRef(new Set<number>());
  const toastTimers = useRef(new Map<number, number>());

  const lexoNjoftimet = useCallback(async () => {
    if (inFlight.current || !navigator.onLine) return;
    inFlight.current = true;
    try {
      const response = await fetch("/api/njoftimet", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(await mesazhGabimi(response, "Njoftimet nuk mund të lexohen."));
      }

      const next = (await response.json()) as NjoftimetResponse;
      const storageKey = "rideshare:njoftimet:seen";
      try {
        const savedIds = JSON.parse(sessionStorage.getItem(storageKey) ?? "[]") as number[];
        savedIds.forEach((id) => seenIds.current.add(id));
      } catch {
        // The in-memory set still prevents duplicate toasts in this mounted session.
      }

      const teReja = initialized.current || notifyFirstSync.current
        ? next.njoftimet.filter((njoftim) => !seenIds.current.has(njoftim.id))
        : [];
      next.njoftimet.forEach((njoftim) => seenIds.current.add(njoftim.id));
      try {
        sessionStorage.setItem(storageKey, JSON.stringify([...seenIds.current]));
      } catch {
        // The in-memory set still prevents duplicate toasts in this mounted session.
      }
      initialized.current = true;
      notifyFirstSync.current = false;
      if (teReja.length > 0) {
        setToasts((current) => [...current, ...teReja]);
        teReja.forEach((njoftim) => {
          const timer = window.setTimeout(() => {
            setToasts((current) => current.filter((item) => item.id !== njoftim.id));
            toastTimers.current.delete(njoftim.id);
          }, 6000);
          toastTimers.current.set(njoftim.id, timer);
        });
      }
      setData(next);
      setGabim("");
      setPoRilidhemi(false);
    } catch (error) {
      setGabim(error instanceof Error ? error.message : "Njoftimet nuk mund të lexohen.");
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const activeToastTimers = toastTimers.current;
    const refresh = () => {
      if (active) void lexoNjoftimet();
    };
    const onOffline = () => {
      setOnline(false);
      setPoRilidhemi(true);
    };
    const onOnline = () => {
      notifyFirstSync.current = true;
      setOnline(true);
      setPoRilidhemi(true);
      refresh();
    };

    const onlineCheck = window.setTimeout(() => {
      setOnline(navigator.onLine);
      if (!navigator.onLine) setPoRilidhemi(true);
    }, 0);
    refresh();
    const timer = window.setInterval(refresh, 5000);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      active = false;
      window.clearTimeout(onlineCheck);
      window.clearInterval(timer);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      activeToastTimers.forEach((toastTimer) => window.clearTimeout(toastTimer));
      activeToastTimers.clear();
    };
  }, [lexoNjoftimet]);

  return (
    <section className="personal-notifications" aria-live="polite">
      <h2>Njoftimet e mia</h2>
      <p className="notification-count">
        Të palexuara: <strong>{data?.tePalexuara ?? 0}</strong>
      </p>
      {poRilidhemi && <p className="connection-notice" role="status">Po rilidhemi</p>}
      {toasts.map((njoftim) => (
        <div className="notification-toast" role="status" key={njoftim.id}>
          <Link href={`/njoftimet/${njoftim.id}`}>
            Kërkesa #{njoftim.kerkesaId} u pranua nga shoferi.
          </Link>
        </div>
      ))}
      {data?.njoftimet.length ? (
        <ul className="notification-list">
          {data.njoftimet.map((njoftim) => (
            <li
              className={`notification-item ${njoftim.readAt ? "read" : "unread"}`}
              key={njoftim.id}
            >
              <Link href={`/njoftimet/${njoftim.id}`}>
                <strong>{njoftim.llojiPergjigjes}</strong>
                <span>{njoftim.nisja} → {njoftim.destinacioni}</span>
                <small>Kërkesa #{njoftim.kerkesaId}</small>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="request-copy">Nuk ke ende njoftime.</p>
      )}
      {!online && <p className="request-copy">Njoftimet e ruajtura shfaqen edhe pa internet.</p>}
      {gabim && <p className="request-error" role="alert">{gabim}</p>}
    </section>
  );
}
