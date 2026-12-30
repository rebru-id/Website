// src/lib/auth-roles.ts
// Satu-satunya tempat membaca role akun, dipakai AuthModal dan AuthModalContext.
// Role disimpan di app_metadata, yang hanya bisa diisi dari sisi server.

import type { User } from "@supabase/supabase-js";
import type { UserRole } from "@/types";

const KNOWN_ROLES: readonly UserRole[] = [
  "admin",
  "mitra",
  "government",
  "collector",
];

export function getUserRoles(user: Pick<User, "app_metadata">): UserRole[] {
  const { roles, role } = user.app_metadata ?? {};
  const raw: unknown[] = Array.isArray(roles) ? roles : [role];
  return raw.filter((r): r is UserRole => KNOWN_ROLES.includes(r as UserRole));
}
