// src/types/index.ts
import { Database as SupabaseDatabase } from "./database";

// Re-export the generated database type for use across the app
export type Database = SupabaseDatabase;

// Helper types for common tables
export type Tables = Database["public"]["Tables"];
export type Vehicle = Tables["vehicles"]["Row"];
export type Contact = Tables["contacts"]["Row"];
export type AdminUser = Tables["admin_users"]["Row"];
