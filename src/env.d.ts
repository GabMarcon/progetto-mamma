/// <reference path="../.astro/types.d.ts" />

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './lib/supabase/database.types';

export interface AuthUserSummary {
  id: string;
  email: string;
}

export interface ShellData {
  profile: Database['public']['Tables']['profiles']['Row'] | null;
  pendingReviews: number;
}

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient<Database>;
      user: AuthUserSummary | null;
      profile: Database['public']['Tables']['profiles']['Row'] | null;
      pendingReviews: number;
      shellPromise: Promise<ShellData> | null;
    }
  }
}

export {};
