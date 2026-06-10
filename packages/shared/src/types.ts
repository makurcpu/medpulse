// Core types for Kenya administrative divisions
export interface County {
  id: number;
  code: string;
  name_en: string;
  name_sw: string | null;
  centroid: {
    latitude: number;
    longitude: number;
  } | null;
  created_at: string;
}

export interface Constituency {
  id: number;
  county_id: number;
  code: string;
  name_en: string;
  name_sw: string | null;
  centroid: {
    latitude: number;
    longitude: number;
  } | null;
  created_at: string;
}

export interface Ward {
  id: number;
  constituency_id: number;
  county_id: number;
  code: string;
  name_en: string;
  name_sw: string | null;
  centroid: {
    latitude: number;
    longitude: number;
  } | null;
  population: number | null;
  created_at: string;
}

// Healthcare facility types
export type FacilityType =
  | 'hospital'
  | 'clinic'
  | 'pharmacy'
  | 'laboratory'
  | 'ambulance'
  | 'emergency_center'
  | 'health_post';

export type AvailabilityStatus = 'open' | 'closed' | 'full' | 'emergency_only';

export type Ownership = 'public' | 'private' | 'faith_based' | 'ngo';

export type CostRange = 'free' | 'low' | 'medium' | 'high';

export interface Facility {
  id: string;
  name_en: string;
  name_sw: string | null;
  type: FacilityType;
  county_id: number;
  constituency_id: number;
  ward_id: number;
  location: {
    latitude: number;
    longitude: number;
  };
  address_en: string | null;
  address_sw: string | null;

  // Contact
  phone: string | null;
  emergency_phone: string | null;
  whatsapp: string | null;
  email: string | null;

  // Operational
  is_24_7: boolean;
  open_hours: Record<string, { open: string; close: string }> | null;
  availability: AvailabilityStatus;
  bed_capacity: number | null;
  available_beds: number | null;

  // Services
  services: string[];

  // Accessibility
  has_wheelchair_access: boolean;
  has_parking: boolean;
  has_elevator: boolean;
  languages: string[];

  // Affordability
  ownership: Ownership | null;
  accepts_sha: boolean;
  accepts_nhif: boolean;
  accepts_insurance: string[];
  cost_range: CostRange | null;

  // Ratings
  rating_avg: number;
  rating_count: number;

  // Metadata
  verified: boolean;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

// AI Chatbot types
export type UrgencyLevel = 'critical' | 'urgent' | 'important' | 'routine';

export type ChatRole = 'user' | 'assistant' | 'agent';

export interface ChatSession {
  id: string;
  user_id: string | null;
  language: 'sw' | 'en';
  symptoms: string[];
  urgency: UrgencyLevel | null;
  recommended_facility_ids: string[];
  escalated_to_human: boolean;
  agent_id: string | null;
  created_at: string;
  ended_at: string | null;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: ChatRole;
  content_en: string | null;
  content_sw: string | null;
  timestamp: string;
}

// Referral types
export interface Referral {
  id: string;
  from_facility_id: string;
  to_facility_id: string;
  specialization: string | null;
  typical_wait_time: string | null; // PostgreSQL interval as string
  notes_en: string | null;
  notes_sw: string | null;
  active: boolean;
  created_at: string;
}

// Emergency hotlines
export interface EmergencyHotline {
  id: number;
  name_en: string;
  name_sw: string;
  number: string;
  category: string;
  description_en: string | null;
  description_sw: string | null;
  available_24_7: boolean;
  sort_order: number;
}

// Search and filter types
export interface FacilitySearchParams {
  wardId?: number;
  latitude?: number;
  longitude?: number;
  maxDistance?: number; // in meters
  type?: FacilityType;
  services?: string[];
  openNow?: boolean;
  accessibility?: {
    wheelchair?: boolean;
    parking?: boolean;
    elevator?: boolean;
  };
  affordability?: {
    acceptsSHA?: boolean;
    acceptsNHIF?: boolean;
    maxCostRange?: CostRange;
  };
  language?: 'sw' | 'en';
}

export interface FacilitySearchResult extends Facility {
  distance?: number; // in meters
  county_name?: string;
  ward_name?: string;
}

// Location detection
export interface UserLocation {
  county: County;
  constituency: Constituency;
  ward: Ward;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
