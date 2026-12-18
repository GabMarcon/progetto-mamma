export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      lesson_progress: {
        Row: {
          completed: boolean;
          completed_at: string | null;
          id: number;
          last_accessed_at: string;
          lesson_slug: string;
          track: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed?: boolean;
          completed_at?: string | null;
          id?: never;
          last_accessed_at?: string;
          lesson_slug: string;
          track: string;
          user_id: string;
        };
        Update: {
          completed?: boolean;
          completed_at?: string | null;
          id?: never;
          last_accessed_at?: string;
          lesson_slug?: string;
          track?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      notebook_notes: {
        Row: {
          created_at: string;
          id: number;
          italian_text: string;
          personal_note: string;
          portuguese_text: string;
          tag: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          italian_text: string;
          personal_note?: string;
          portuguese_text?: string;
          tag?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: never;
          italian_text?: string;
          personal_note?: string;
          portuguese_text?: string;
          tag?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          current_streak: number;
          display_name: string;
          last_study_date: string | null;
          longest_streak: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          current_streak?: number;
          display_name?: string;
          last_study_date?: string | null;
          longest_streak?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          current_streak?: number;
          display_name?: string;
          last_study_date?: string | null;
          longest_streak?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      quiz_attempts: {
        Row: {
          completed_at: string;
          details: NonNullable<Json>;
          id: number;
          quiz_slug: string;
          score: number;
          total_questions: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string;
          details?: NonNullable<Json>;
          id?: never;
          quiz_slug: string;
          score: number;
          total_questions: number;
          user_id: string;
        };
        Update: {
          completed_at?: string;
          details?: NonNullable<Json>;
          id?: never;
          quiz_slug?: string;
          score?: number;
          total_questions?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      review_queue: {
        Row: {
          consecutive_correct: number;
          id: number;
          last_reviewed_at: string;
          mastered: boolean;
          question_id: string;
          quiz_slug: string;
          user_id: string;
          wrong_count: number;
        };
        ComputedFields: never;
        Insert: {
          consecutive_correct?: number;
          id?: never;
          last_reviewed_at?: string;
          mastered?: boolean;
          question_id: string;
          quiz_slug: string;
          user_id: string;
          wrong_count?: number;
        };
        Update: {
          consecutive_correct?: number;
          id?: never;
          last_reviewed_at?: string;
          mastered?: boolean;
          question_id?: string;
          quiz_slug?: string;
          user_id?: string;
          wrong_count?: number;
        };
        Relationships: [];
      };
      saved_phrases: {
        Row: {
          category: string;
          created_at: string;
          id: number;
          italian_text: string;
          phrase_id: string;
          portuguese_text: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          created_at?: string;
          id?: never;
          italian_text: string;
          phrase_id: string;
          portuguese_text: string;
          user_id: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          id?: never;
          italian_text?: string;
          phrase_id?: string;
          portuguese_text?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
