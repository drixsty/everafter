/**
 * Types de la base, alignés sur supabase/migrations.
 * À régénérer après chaque migration : `npm run db:types`.
 */
import type { SavedGameAnswers } from "@/features/games/domain/game-answers";

export type GuestStatus = "pending" | "approved" | "declined";
export type StaffRole = "admin" | "security";
export type ScanOutcome = "ok" | "duplicate" | "unknown" | "revoked" | "wrong_day";
export type AlbumCategory = "couple" | "traditions" | "details" | "guests";
export type AlbumSource = "guest" | "admin";

type Timestamp = string;

export interface Database {
  public: {
    Tables: {
      guests: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          phone: string;
          email: string | null;
          locale: string;
          party_size: number;
          needs_visa_letter: boolean;
          dietary: string | null;
          message: string | null;
          game_answers: SavedGameAnswers | null;
          status: GuestStatus;
          created_at: Timestamp;
          reviewed_at: Timestamp | null;
          reviewed_by: string | null;
        };
        Insert: never;
        Update: {
          status?: GuestStatus;
          reviewed_at?: Timestamp | null;
          reviewed_by?: string | null;
        };
        Relationships: [];
      };
      guest_days: {
        Row: { guest_id: string; day_id: number };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      venue_tables: {
        Row: { id: string; day_id: number; label: string; capacity: number; created_at: Timestamp };
        Insert: { day_id: number; label: string; capacity: number };
        Update: { label?: string; capacity?: number };
        Relationships: [];
      };
      seat_assignments: {
        Row: { guest_id: string; day_id: number; table_id: string; seat_number: number };
        Insert: { guest_id: string; day_id: number; table_id: string; seat_number: number };
        Update: { table_id?: string; seat_number?: number };
        Relationships: [];
      };
      invitations: {
        Row: {
          id: string;
          guest_id: string;
          day_id: number;
          token: string;
          token_hash: string;
          issued_at: Timestamp;
          sent_at: Timestamp | null;
          revoked: boolean;
        };
        Insert: never;
        Update: { sent_at?: Timestamp | null; revoked?: boolean };
        Relationships: [];
      };
      scans: {
        Row: {
          id: string;
          invitation_id: string | null;
          day_id: number;
          outcome: ScanOutcome;
          scanned_at: Timestamp;
          scanned_by: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      staff: {
        Row: { user_id: string; role: StaffRole; created_at: Timestamp };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      album_photos: {
        Row: {
          id: string;
          storage_path: string;
          title: string | null;
          uploaded_by_name: string | null;
          category: AlbumCategory;
          visible: boolean;
          source: AlbumSource;
          created_at: Timestamp;
          created_by: string | null;
        };
        Insert: {
          storage_path: string;
          title?: string | null;
          uploaded_by_name?: string | null;
          category?: AlbumCategory;
          visible?: boolean;
          source?: AlbumSource;
          created_by?: string | null;
        };
        Update: {
          title?: string | null;
          category?: AlbumCategory;
          visible?: boolean;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      submit_rsvp: {
        Args: {
          p_first_name: string;
          p_last_name: string;
          p_phone: string;
          p_email: string | null;
          p_locale: string;
          p_party_size: number;
          p_needs_visa_letter: boolean;
          p_dietary: string | null;
          p_message: string | null;
          p_days: number[];
          p_game_answers?: SavedGameAnswers | null;
        };
        Returns: string;
      };
      issue_invitation: {
        Args: { p_guest_id: string; p_day_id: number };
        Returns: { id: string; token: string }[];
      };
      redeem_invitation: {
        Args: { p_token_hash: string; p_day_id: number; p_scanned_at?: string };
        Returns: {
          outcome: ScanOutcome;
          guest_name: string | null;
          party_size: number | null;
          table_label: string | null;
          seat_number: number | null;
        }[];
      };
      get_invitation: {
        Args: { p_token: string };
        Returns: {
          guest_name: string;
          day_id: number;
          table_label: string | null;
          seat_number: number | null;
          revoked: boolean;
        }[];
      };
      day_roster: {
        Args: { p_day_id: number };
        Returns: {
          token_hash: string;
          guest_name: string;
          party_size: number;
          table_label: string | null;
          seat_number: number | null;
          redeemed: boolean;
          revoked: boolean;
        }[];
      };
      staff_role: {
        Args: Record<string, never>;
        Returns: StaffRole | null;
      };
      submit_album_photo: {
        Args: {
          p_storage_path: string;
          p_title: string | null;
          p_uploaded_by_name: string | null;
          p_category: AlbumCategory;
        };
        Returns: string;
      };
      list_public_album_photos: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          storage_path: string;
          title: string | null;
          uploaded_by_name: string | null;
          category: AlbumCategory;
          created_at: Timestamp;
        }[];
      };
    };
    Enums: {
      guest_status: GuestStatus;
      staff_role: StaffRole;
      scan_outcome: ScanOutcome;
      album_category: AlbumCategory;
      album_source: AlbumSource;
    };
    CompositeTypes: Record<string, never>;
  };
}
