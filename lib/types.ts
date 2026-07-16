export type BragCategory = "work" | "personal" | "fitness" | "other";

export interface Database {
  public: {
    Tables: {
      couples: {
        Row: { id: string; created_at: string };
        Insert: { id?: string; created_at?: string };
        Update: { id?: string; created_at?: string };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          couple_id: string;
          partner_slot: 1 | 2;
          display_name: string;
          created_at: string;
        };
        Insert: {
          id: string;
          couple_id: string;
          partner_slot: 1 | 2;
          display_name: string;
          created_at?: string;
        };
        Update: { display_name?: string };
        Relationships: [];
      };
      gratitude_entries: {
        Row: {
          id: string;
          couple_id: string;
          author_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          author_id: string;
          content: string;
          created_at?: string;
        };
        Update: { content?: string };
        Relationships: [];
      };
      brag_posts: {
        Row: {
          id: string;
          couple_id: string;
          author_id: string;
          subject_id: string;
          category: BragCategory;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          author_id: string;
          subject_id: string;
          category: BragCategory;
          content: string;
          created_at?: string;
        };
        Update: { category?: BragCategory; content?: string };
        Relationships: [];
      };
      brag_reactions: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          emoji: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          emoji: string;
          created_at?: string;
        };
        Update: { emoji?: string };
        Relationships: [];
      };
      compliments: {
        Row: {
          id: string;
          couple_id: string;
          sender_id: string;
          recipient_id: string;
          content: string;
          unlock_at: string;
          created_at: string;
          read_at: string | null;
        };
        Insert: {
          id?: string;
          couple_id: string;
          sender_id: string;
          recipient_id: string;
          content: string;
          unlock_at: string;
          created_at?: string;
          read_at?: string | null;
        };
        Update: { read_at?: string | null };
        Relationships: [];
      };
      mood_checkins: {
        Row: {
          id: string;
          couple_id: string;
          user_id: string;
          mood_score: number;
          emoji: string;
          checkin_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          user_id: string;
          mood_score: number;
          emoji: string;
          checkin_date: string;
          created_at?: string;
        };
        Update: { mood_score?: number; emoji?: string };
        Relationships: [];
      };
      ama_questions: {
        Row: { id: string; text: string; category: string; tone: "light" | "deep" };
        Insert: { id?: string; text: string; category: string; tone: "light" | "deep" };
        Update: { text?: string; category?: string; tone?: "light" | "deep" };
        Relationships: [];
      };
      ama_daily: {
        Row: {
          id: string;
          couple_id: string;
          question_id: string;
          checkin_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          couple_id: string;
          question_id: string;
          checkin_date: string;
          created_at?: string;
        };
        Update: { question_id?: string };
        Relationships: [];
      };
      ama_answers: {
        Row: {
          id: string;
          daily_id: string;
          user_id: string;
          answer_text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          daily_id: string;
          user_id: string;
          answer_text: string;
          created_at?: string;
        };
        Update: { answer_text?: string };
        Relationships: [];
      };
      rmm_questions: {
        Row: { id: string; text: string; category: string };
        Insert: { id?: string; text: string; category: string };
        Update: { text?: string; category?: string };
        Relationships: [];
      };
      rmm_rounds: {
        Row: {
          id: string;
          couple_id: string;
          question_id: string;
          created_at: string;
          revealed_at: string | null;
          match: boolean | null;
        };
        Insert: {
          id?: string;
          couple_id: string;
          question_id: string;
          created_at?: string;
          revealed_at?: string | null;
          match?: boolean | null;
        };
        Update: { match?: boolean | null };
        Relationships: [];
      };
      rmm_answers: {
        Row: {
          id: string;
          round_id: string;
          user_id: string;
          answer_text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          round_id: string;
          user_id: string;
          answer_text: string;
          created_at?: string;
        };
        Update: { answer_text?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      signup_slots_remaining: {
        Args: Record<string, never>;
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
