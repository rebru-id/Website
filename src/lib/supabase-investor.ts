// src/lib/supabase-investor.ts
// Data layer permintaan investor deck untuk admin. Formulirnya ada di
// src/components/sections/InvestorDeckModal.tsx.

import { createClient } from "./supabase/client";

const supabase = createClient();

export type DeckRequestStatus = "new" | "sent" | "archived";

export interface DeckRequest {
  id: string;
  full_name: string;
  email: string;
  organization: string;
  investor_type: string;
  message: string | null;
  status: DeckRequestStatus;
  submitted_at: string;
}

export async function fetchDeckRequests(): Promise<DeckRequest[]> {
  const { data, error } = await supabase
    .from("investor_deck_requests")
    .select(
      "id, full_name, email, organization, investor_type, message, status, submitted_at",
    )
    .order("submitted_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data as DeckRequest[]) ?? [];
}

export async function countNewDeckRequests(): Promise<number> {
  const { count, error } = await supabase
    .from("investor_deck_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");

  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function updateDeckRequestStatus(
  id: string,
  status: DeckRequestStatus,
): Promise<void> {
  // .select() wajib: update yang ditolak RLS tidak menghasilkan error,
  // hanya nol baris.
  const { data, error } = await supabase
    .from("investor_deck_requests")
    .update({ status })
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("Permintaan tidak diperbarui");
}
