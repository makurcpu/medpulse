import type {
  ApiResponse,
  PaginatedResponse,
  County,
  Constituency,
  Ward,
  Facility,
  FacilitySearchParams,
  FacilitySearchResult,
  EmergencyHotline,
  ChatSession,
  ChatMessage,
  Referral,
  UserLocation,
} from '@medpulse/shared';

/**
 * MedPulse API Client
 */
export class MedPulseClient {
  private baseUrl: string;
  private language: 'sw' | 'en';

  constructor(baseUrl: string = '/api', language: 'sw' | 'en' = 'sw') {
    this.baseUrl = baseUrl;
    this.language = language;
  }

  setLanguage(language: 'sw' | 'en') {
    this.language = language;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': this.language,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        // Routes return errors as { success: false, error: { message, code } },
        // but some may return a flat { message }. Handle both.
        const message =
          body?.error?.message || body?.message || `Request failed (${response.status})`;
        return {
          success: false,
          error: {
            message,
            code: body?.error?.code || body?.code,
          },
        };
      }

      const json = await response.json();
      // API routes already return an { success, data } envelope. Pass it
      // through directly so callers get the payload at `response.data`
      // instead of a double-wrapped object.
      if (json && typeof json === 'object' && 'success' in json) {
        return json as ApiResponse<T>;
      }
      return { success: true, data: json as T };
    } catch (error) {
      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Network error',
        },
      };
    }
  }

  // Location endpoints
  async getCounties(): Promise<ApiResponse<County[]>> {
    return this.request<County[]>('/location/counties');
  }

  async getConstituencies(countyId: number): Promise<ApiResponse<Constituency[]>> {
    return this.request<Constituency[]>(`/location/constituencies/${countyId}`);
  }

  async getWards(constituencyId: number): Promise<ApiResponse<Ward[]>> {
    return this.request<Ward[]>(`/location/wards/${constituencyId}`);
  }

  async reverseGeocode(
    latitude: number,
    longitude: number
  ): Promise<ApiResponse<UserLocation>> {
    return this.request<UserLocation>('/location/reverse-geocode', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  // Facility endpoints
  async searchFacilities(
    params: FacilitySearchParams
  ): Promise<ApiResponse<FacilitySearchResult[]>> {
    return this.request<FacilitySearchResult[]>('/facilities/search', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getFacility(id: string): Promise<ApiResponse<Facility>> {
    return this.request<Facility>(`/facilities/${id}`);
  }

  async getNearbyFacilities(
    latitude: number,
    longitude: number,
    maxDistance: number = 10000
  ): Promise<ApiResponse<FacilitySearchResult[]>> {
    return this.searchFacilities({ latitude, longitude, maxDistance });
  }

  // Emergency hotlines
  async getEmergencyHotlines(): Promise<ApiResponse<EmergencyHotline[]>> {
    return this.request<EmergencyHotline[]>('/hotlines');
  }

  // Chat endpoints
  async createChatSession(
    language: 'sw' | 'en' = this.language
  ): Promise<ApiResponse<ChatSession>> {
    return this.request<ChatSession>('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ language }),
    });
  }

  async sendChatMessage(
    sessionId: string,
    message: string
  ): Promise<ApiResponse<ChatMessage>> {
    return this.request<ChatMessage>('/chat/messages', {
      method: 'POST',
      body: JSON.stringify({ sessionId, message }),
    });
  }

  async getChatHistory(sessionId: string): Promise<ApiResponse<ChatMessage[]>> {
    return this.request<ChatMessage[]>(`/chat/sessions/${sessionId}/messages`);
  }

  async escalateToHuman(sessionId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/chat/sessions/${sessionId}/escalate`, {
      method: 'POST',
    });
  }

  // Referral endpoints
  async getReferrals(facilityId: string): Promise<ApiResponse<Referral[]>> {
    return this.request<Referral[]>(`/referrals/facility/${facilityId}`);
  }

  async createReferral(referral: Partial<Referral>): Promise<ApiResponse<Referral>> {
    return this.request<Referral>('/referrals', {
      method: 'POST',
      body: JSON.stringify(referral),
    });
  }
}

// Create default client instance
export const apiClient = new MedPulseClient();
