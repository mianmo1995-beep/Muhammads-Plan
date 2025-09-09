import { projectId, publicAnonKey } from './supabase/info';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  success: boolean;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-7e25cd44`;
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
    accessToken?: string
  ): Promise<ApiResponse<T>> {
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      // Use access token if provided, otherwise use public anon key
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      } else {
        headers.Authorization = `Bearer ${publicAnonKey}`;
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Error ${response.status}:`, errorText);
        return {
          success: false,
          error: errorText || `HTTP ${response.status}`,
        };
      }

      const data = await response.json();
      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('API Request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    return this.request('/health');
  }

  // Auth endpoints
  async signUp(email: string, password: string, userData: any): Promise<ApiResponse> {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, userData }),
    });
  }

  // Profile endpoints
  async getProfile(accessToken: string): Promise<ApiResponse> {
    return this.request('/profile', {}, accessToken);
  }

  async updateProfile(updates: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }, accessToken);
  }

  // Events endpoints
  async getEvents(accessToken: string): Promise<ApiResponse> {
    return this.request('/events', {}, accessToken);
  }

  async createEvent(eventData: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    }, accessToken);
  }

  async updateEvent(eventId: string, updates: any, accessToken: string): Promise<ApiResponse> {
    return this.request(`/events/${eventId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }, accessToken);
  }

  // Services endpoints - Now supports optional authentication
  async getServices(params?: { 
    category?: string; 
    location?: string; 
    search?: string; 
    limit?: number 
  }, accessToken?: string): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.location) queryParams.append('location', params.location);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const queryString = queryParams.toString();
    return this.request(`/services${queryString ? `?${queryString}` : ''}`, {}, accessToken);
  }

  async createService(serviceData: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/services', {
      method: 'POST',
      body: JSON.stringify(serviceData),
    }, accessToken);
  }

  async getService(serviceId: string, accessToken?: string): Promise<ApiResponse> {
    return this.request(`/services/${serviceId}`, {}, accessToken);
  }

  // Bookings endpoints
  async getBookings(accessToken: string): Promise<ApiResponse> {
    return this.request('/bookings', {}, accessToken);
  }

  async createBooking(bookingData: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    }, accessToken);
  }

  async updateBooking(bookingId: string, updates: any, accessToken: string): Promise<ApiResponse> {
    return this.request(`/bookings/${bookingId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }, accessToken);
  }

  // Tasks endpoints
  async getTasks(accessToken: string, eventId?: string): Promise<ApiResponse> {
    const queryString = eventId ? `?eventId=${eventId}` : '';
    return this.request(`/tasks${queryString}`, {}, accessToken);
  }

  async createTask(taskData: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    }, accessToken);
  }

  async updateTask(taskId: string, updates: any, accessToken: string): Promise<ApiResponse> {
    return this.request(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }, accessToken);
  }

  // Conversations endpoints
  async getConversations(accessToken: string): Promise<ApiResponse> {
    return this.request('/conversations', {}, accessToken);
  }

  async createConversation(participantId: string, initialMessage: string, accessToken: string): Promise<ApiResponse> {
    return this.request('/conversations', {
      method: 'POST',
      body: JSON.stringify({ participantId, initialMessage }),
    }, accessToken);
  }

  // Messages endpoints
  async getMessages(conversationId: string, accessToken: string): Promise<ApiResponse> {
    return this.request(`/messages/${conversationId}`, {}, accessToken);
  }

  async sendMessage(messageData: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    }, accessToken);
  }

  // Notifications endpoints
  async getNotifications(accessToken: string): Promise<ApiResponse> {
    return this.request('/notifications', {}, accessToken);
  }

  async markNotificationRead(notificationId: string, accessToken: string): Promise<ApiResponse> {
    return this.request(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    }, accessToken);
  }

  // Reviews endpoints - Public for reading, authenticated for writing
  async getReviews(serviceId: string, accessToken?: string): Promise<ApiResponse> {
    return this.request(`/reviews/${serviceId}`, {}, accessToken);
  }

  async createReview(reviewData: any, accessToken: string): Promise<ApiResponse> {
    return this.request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }, accessToken);
  }

  // Generic HTTP methods
  async get<T = any>(endpoint: string, params?: Record<string, any>, accessToken?: string): Promise<ApiResponse<T>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    return this.request(`${endpoint}${queryString ? `?${queryString}` : ''}`, {}, accessToken);
  }

  async post<T = any>(endpoint: string, data?: any, accessToken?: string): Promise<ApiResponse<T>> {
    return this.request(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }, accessToken);
  }

  async put<T = any>(endpoint: string, data?: any, accessToken?: string): Promise<ApiResponse<T>> {
    return this.request(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }, accessToken);
  }

  async delete<T = any>(endpoint: string, accessToken?: string): Promise<ApiResponse<T>> {
    return this.request(endpoint, {
      method: 'DELETE',
    }, accessToken);
  }

  // Public endpoints that don't require authentication
  async getPublicServices(params?: { 
    category?: string; 
    location?: string; 
    search?: string; 
    limit?: number 
  }): Promise<ApiResponse> {
    return this.getServices(params); // Uses public anon key
  }

  // Initialize mock data (development only)
  async initMockData(): Promise<ApiResponse> {
    return this.request('/init-mock-data', {
      method: 'POST',
    });
  }
}

export const api = new ApiClient();