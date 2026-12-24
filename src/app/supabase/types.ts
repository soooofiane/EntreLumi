export type Level = 'L1' | 'L2' | 'L3' | 'LP' | 'M1' | 'M2' | 'Doctorat' | 'DU';

export interface Profile {
  first_name: string | null;
  faculty_id: number;
  campus_id: number;
  level: Level;
  interests: string[];
}

export interface NewListing {
  category: string;
  campus_id: number;
  title: string;
  description?: string;
  price_cents: number;
}

export interface NewReport {
  target_label: string;
  reason: string;
  details?: string;
  screenshot_path?: string;
  reported_user_id?: string;
  listing_id?: string;
  help_request_id?: string;
  event_id?: string;
  session_id?: string;
  conversation_id?: string;
}
