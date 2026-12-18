/// <reference path="../.astro/types.d.ts" />

import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from './lib/supabase/database.types';

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient<Database>;
      user: User | null;
      profile: Database['public']['Tables']['profiles']['Row'] | null;
      pendingReviews: number;
    }
  }
}

export {};
