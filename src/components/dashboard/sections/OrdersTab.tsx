"use client";
// src/components/dashboard/sections/OrdersTab.tsx
// Daftar pesanan dari tabel orders, dengan perubahan status.

import { useState } from "react";
import { formatCurrency } from "@/utils";
import { formatDisplayDate, toLocalDateStr, toLocalTimeStr } from "@/utils/date";
import { reportError } from "@/lib/report-error";
import { useDashToast } from "@/components/dashboard/DashToastContext";
import {
  updateOrderStatus,
  type Order,
  type OrderStatus,
} from "@/lib/supabase-orders";
import {
  ActionButton,
  ListState,
  StatusFilter,
  StatusPill,
  type StatusStyle,
} from "./AdminListParts";

const STATUS: Record<OrderStatus, StatusStyle> = {
  pending: {
    label: "Menunggu",
    color: "var(--coffee-latte)",
    bg: "rgba(196,136,47,0.12)",
    border: "rgba(196,136,47,0.35)",
  },
  processing: {
    label: "Diproses",
    color: "var(--teal)",
    bg: "var(--teal-bg)",
    border: "var(--teal-border)",
  },
  done: {
    label: "Selesai",
    color: "var(--forest-sage)",
    bg: "rgba(45,90,46,0.12)",
    border: "rgba(45,90,46,0.3)",
  },
  cancelled: {
    label: "Dibatalkan",
    color: "var(--text-muted)",
    bg: "transparent",
    border: "var(--border-subtle)",
  },
};

const NEXT_ACTIONS: Record<
  OrderStatus,
  { to: OrderStatus; label: string; primary?: boolean }[]
> = {
  pending: [
    { to: "cancelled", label: "Batalkan" },
    { to: "processing", label: "Proses", primary: true },
  ],
  processing: [
    { to: "cancelled", label: "Batalkan" },
    { to: "done", label: "Tandai selesai", primary: true },
  ],
  done: [{ to: "processing", label: "Buka lagi" }],
  cancelled: [{ to: "pending", label: "Buka lagi" }],
};

const SOURCE_LABEL: Record<string, string> = {
  "/products": "Halaman produk",
  "/ig": "Instagram",
};

type Filter = OrderStatus | "all";

export default function OrdersTab({
  orders,
  loading,
  error,
  onReload,
  onStatusChanged,
}: {
  orders: Order[];
  loading: boolean;
  error: boolean;
  onReload: () => void;
  onStatusChanged: (id: string, status: OrderStatus) => void;
}) {
  const { show } = useDashToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [savingId, setSavingId] = useState<string | null>(null);

  if (loading)
    return <ListState icon="fa-circle-notch fa-spin" text="Memuat pesanan…" />;
  if (error)
    return (
      <ListState
        icon="fa-exclamation-circle"
        text="Pesanan gagal dimuat."
        onRetry={onReload}
      />
    );

  async function changeStatus(order: Order, status: OrderStatus) {
    setSavingId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      onStatusChanged(order.id, status);
      show(`Status pesanan: ${STATUS[status].label}`);
    } catch (err) {
      reportError("OrdersTab.changeStatus", err);
      show("Status gagal disimpan. Coba lagi.", "error");
    } finally {
      setSavingId(null);
    }
  }

  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const visible =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <StatusFilter<Filter>
        active={filter}
        onChange={setFilter}
        options={[
          { id: "all", label: "Semua", count: orders.length },
          ...(Object.keys(STATUS) as OrderStatus[]).map((s) => ({
            id: s,
            label: STATUS[s].label,
            count: count(s),
          })),
        ]}
      />

      {visible.length === 0 && (
        <ListState icon="fa-box-open" text="Belum ada pesanan di sini." />
      )}

      <ul className="flex flex-col gap-2.5">
        {visible.map((order) => (
          <li
            key={order.id}
            className="flex items-start gap-4 rounded-lg"
            style={{
              background: "var(--bg-card)",
              border: "0.5px solid var(--border-subtle)",
              padding: "14px 16px",
            }}
          >
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className="text-[13px] font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {formatDisplayDate(toLocalDateStr(order.created_at))},{" "}
                  {toLocalTimeStr(order.created_at)} WITA
                </span>
                <StatusPill style={STATUS[order.status] ?? STATUS.pending} />
              </div>
              <ul
                className="text-[12px] mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                {order.order_items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.products?.name ?? item.product_id}{" "}
                    ({item.variant})
                  </li>
                ))}
                {order.order_items.length === 0 && (
                  <li>Rincian barang tidak tercatat</li>
                )}
              </ul>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {order.customer_name ?? "Nama pembeli ada di chat WhatsApp"}
                {order.customer_phone && ` · ${order.customer_phone}`}
                {order.source &&
                  ` · ${SOURCE_LABEL[order.source] ?? order.source}`}
                {" · "}
                <span style={{ fontFamily: "var(--font-space-mono)" }}>
                  {order.id.slice(0, 8)}
                </span>
              </p>
            </div>

            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <p
                className="text-[14px] font-medium"
                style={{ color: "var(--coffee-latte)" }}
              >
                {formatCurrency(order.total_amount)}
              </p>
              <div className="flex gap-1.5">
                {(NEXT_ACTIONS[order.status] ?? []).map((a) => (
                  <ActionButton
                    key={a.to}
                    primary={a.primary}
                    disabled={savingId !== null}
                    onClick={() => changeStatus(order, a.to)}
                  >
                    {a.label}
                  </ActionButton>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
