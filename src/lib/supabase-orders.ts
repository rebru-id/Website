// src/lib/supabase-orders.ts
// Data layer pesanan untuk admin. Penulisan pesanan baru dari website ada di
// src/services/order-supabase.ts.

import { createClient } from "./supabase/client";

const supabase = createClient();

export type OrderStatus = "pending" | "processing" | "done" | "cancelled";

export interface OrderItem {
  id: string;
  product_id: string | null;
  variant: string;
  quantity: number;
  price: number;
  subtotal: number;
  // null jika produknya sudah dinonaktifkan atau dihapus
  products: { name: string } | null;
}

export interface Order {
  id: string;
  customer_name: string | null;
  customer_phone: string | null;
  channel: string | null;
  source: string | null;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  order_items: OrderItem[];
}

export async function fetchOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, customer_name, customer_phone, channel, source, status, total_amount, created_at, order_items(id, product_id, variant, quantity, price, subtotal, products(name))",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as unknown as Order[]) ?? [];
}

export async function countPendingOrders(): Promise<number> {
  const { count, error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<void> {
  // .select() wajib: update yang ditolak RLS tidak menghasilkan error,
  // hanya nol baris.
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("Pesanan tidak diperbarui");
}
