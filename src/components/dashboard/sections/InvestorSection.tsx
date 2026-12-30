"use client";
// src/components/dashboard/sections/InvestorSection.tsx
// Daftar permintaan investor deck dari formulir di website.

import { useCallback, useEffect, useState } from "react";
import { formatDisplayDate, toLocalDateStr } from "@/utils/date";
import { reportError } from "@/lib/report-error";
import { useDashToast } from "@/components/dashboard/DashToastContext";
import {
  fetchDeckRequests,
  updateDeckRequestStatus,
  type DeckRequest,
  type DeckRequestStatus,
} from "@/lib/supabase-investor";
import {
  ActionButton,
  ListState,
  StatusFilter,
  StatusPill,
  type StatusStyle,
} from "./AdminListParts";

const STATUS: Record<DeckRequestStatus, StatusStyle> = {
  new: {
    label: "Baru",
    color: "var(--coffee-latte)",
    bg: "rgba(196,136,47,0.12)",
    border: "rgba(196,136,47,0.35)",
  },
  sent: {
    label: "Deck terkirim",
    color: "var(--forest-sage)",
    bg: "rgba(45,90,46,0.12)",
    border: "rgba(45,90,46,0.3)",
  },
  archived: {
    label: "Diarsip",
    color: "var(--text-muted)",
    bg: "transparent",
    border: "var(--border-subtle)",
  },
};

const NEXT_ACTIONS: Record<
  DeckRequestStatus,
  { to: DeckRequestStatus; label: string; primary?: boolean }[]
> = {
  new: [
    { to: "archived", label: "Arsipkan" },
    { to: "sent", label: "Tandai deck terkirim", primary: true },
  ],
  sent: [{ to: "new", label: "Buka lagi" }],
  archived: [{ to: "new", label: "Buka lagi" }],
};

const TYPE_LABEL: Record<string, string> = {
  angel: "Angel investor",
  vc: "Venture capital",
  corporate: "Korporasi / strategis",
  impact: "Impact fund",
  other: "Lainnya",
};

type Filter = DeckRequestStatus | "all";

export default function InvestorSection({
  onNewCount,
}: {
  onNewCount: (count: number) => void;
}) {
  const { show } = useDashToast();
  const [requests, setRequests] = useState<DeckRequest[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(false);
    try {
      setRequests(await fetchDeckRequests());
    } catch (err) {
      reportError("InvestorSection.load", err);
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const newCount = requests?.filter((r) => r.status === "new").length;
  useEffect(() => {
    if (newCount !== undefined) onNewCount(newCount);
  }, [newCount, onNewCount]);

  async function changeStatus(id: string, status: DeckRequestStatus) {
    setSavingId(id);
    try {
      await updateDeckRequestStatus(id, status);
      setRequests(
        (prev) =>
          prev?.map((r) => (r.id === id ? { ...r, status } : r)) ?? null,
      );
      show(`Status permintaan: ${STATUS[status].label}`);
    } catch (err) {
      reportError("InvestorSection.changeStatus", err);
      show("Status gagal disimpan. Coba lagi.", "error");
    } finally {
      setSavingId(null);
    }
  }

  const list = requests ?? [];
  const visible =
    filter === "all" ? list : list.filter((r) => r.status === filter);

  return (
    <div>
      <div className="dash-section-header">
        <h2 className="dash-section-title">Investor Deck</h2>
        <p className="dash-section-sub">
          {newCount === undefined
            ? "Permintaan dari formulir di website"
            : `${newCount} permintaan baru`}
        </p>
      </div>

      {error ? (
        <ListState
          icon="fa-exclamation-circle"
          text="Permintaan gagal dimuat."
          onRetry={load}
        />
      ) : !requests ? (
        <ListState icon="fa-circle-notch fa-spin" text="Memuat permintaan…" />
      ) : (
        <>
          <StatusFilter<Filter>
            active={filter}
            onChange={setFilter}
            options={[
              { id: "all", label: "Semua", count: list.length },
              ...(Object.keys(STATUS) as DeckRequestStatus[]).map((s) => ({
                id: s,
                label: STATUS[s].label,
                count: list.filter((r) => r.status === s).length,
              })),
            ]}
          />

          {visible.length === 0 && (
            <ListState icon="fa-inbox" text="Belum ada permintaan di sini." />
          )}

          <ul className="flex flex-col gap-2.5">
            {visible.map((r) => (
              <li
                key={r.id}
                className="flex items-start gap-4 rounded-lg"
                style={{
                  background: "var(--bg-card)",
                  border: "0.5px solid var(--border-subtle)",
                  padding: "14px 16px",
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className="text-[13px] font-medium"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {r.full_name}
                    </span>
                    <StatusPill style={STATUS[r.status] ?? STATUS.new} />
                  </div>
                  <p
                    className="text-[12px] mb-1"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {r.organization} ·{" "}
                    {TYPE_LABEL[r.investor_type] ?? r.investor_type} ·{" "}
                    {formatDisplayDate(toLocalDateStr(r.submitted_at))}
                  </p>
                  <a
                    href={`mailto:${encodeURIComponent(r.email).replace("%40", "@")}`}
                    className="text-[12px] underline break-all"
                    style={{ color: "var(--coffee-latte)" }}
                  >
                    {r.email}
                  </a>
                  {r.message && (
                    <p
                      className="text-[12px] mt-2 whitespace-pre-wrap break-words"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {r.message}
                    </p>
                  )}
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  {(NEXT_ACTIONS[r.status] ?? []).map((a) => (
                    <ActionButton
                      key={a.to}
                      primary={a.primary}
                      disabled={savingId !== null}
                      onClick={() => changeStatus(r.id, a.to)}
                    >
                      {a.label}
                    </ActionButton>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
