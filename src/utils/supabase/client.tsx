import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './info'

// Create a single supabase client for interacting with your database
// Using singleton pattern to prevent multiple client instances
let supabaseInstance: ReturnType<typeof createClient> | null = null;

export const supabase = (() => {
  if (!supabaseInstance) {
    supabaseInstance = createClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey,
      {
        auth: {
          persistSession: true,
          storageKey: 'eventcraft-auth-token',
          autoRefreshToken: true,
        },
        global: {
          headers: {
            'X-Client-Info': 'eventcraft-web',
          },
        },
      }
    );
  }
  return supabaseInstance;
})();

export type Database = {
  public: {
    Tables: {
      kv_store_7e25cd44: {
        Row: {
          key: string
          value: any
          created_at: string
          updated_at: string
        }
        Insert: {
          key: string
          value: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          key?: string
          value?: any
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export interface UserProfile {
  id: string
  email: string
  role: 'vendor' | 'client' | 'admin'
  firstName: string
  lastName: string
  phone?: string
  bio?: string
  location?: string
  avatar?: string
  verified: boolean
  onboardingComplete: boolean
  createdAt: string
  updatedAt: string
  
  // Vendor-specific fields
  businessName?: string
  businessType?: string
  services?: string[]
  yearsExperience?: number
  teamSize?: number
  coverage?: string[]
  portfolio?: string[]
  
  // Settings
  notifications?: {
    email: boolean
    sms: boolean
    push: boolean
    marketing: boolean
  }
  privacy?: {
    showEmail: boolean
    showPhone: boolean
    showLocation: boolean
  }
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderAvatar?: string
  message: string
  type: 'text' | 'image' | 'file' | 'system'
  fileUrl?: string
  fileName?: string
  timestamp: string
  read: boolean
}

export interface Booking {
  id: string
  clientId: string
  vendorId: string
  serviceId: string
  eventDate: string
  eventTime: string
  duration: number
  location: string
  eventType: string
  guestCount: number
  budget: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Review {
  id: string
  bookingId: string
  clientId: string
  vendorId: string
  rating: number
  title: string
  comment: string
  photos?: string[]
  verified: boolean
  helpful: number
  createdAt: string
}

export interface VendorService {
  id: string
  vendorId: string
  title: string
  category: string
  description: string
  price: number
  priceType: string
  duration: number
  location: string
  coverage: string[]
  features: string[]
  portfolio: string[]
  tags: string[]
  active: boolean
  featured: boolean
  createdAt: string
  updatedAt: string
}