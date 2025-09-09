export type Page = 
  | 'splash'
  | 'auth'
  | 'login'
  | 'signup'
  | 'home'
  | 'role-selection'
  | 'vendor-onboarding'
  | 'client-onboarding'
  | 'vendor-dashboard'
  | 'client-dashboard'
  | 'admin-dashboard'
  | 'chat'
  | 'services'
  | 'service-detail'
  | 'vendor-profile'
  | 'service-creation'
  | 'booking'
  | 'reviews'
  | 'write-review'
  | 'notifications'
  | 'blog'
  | 'blog-detail'
  | 'moodboard'
  | 'payment'
  | 'settings'
  | 'help'
  | 'timeline'
  | 'budget'
  | 'portfolio'
  | 'guest-list'
  | 'tasks'
  | 'calendar'
  | 'profile-editor'
  | 'advanced-search'
  | 'calendar-integration'
  | 'event-manager';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'vendor' | 'client' | 'admin' | null;
  avatar?: string;
  phone: string;
  location: string;
  businessName?: string;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  userId: string;
  name: string;
  type: 'wedding' | 'birthday' | 'corporate' | 'anniversary' | 'graduation' | 'other';
  date: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  progress: number;
  budget: number;
  spent: number;
  guestCount: number;
  location: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  vendorId: string;
  vendorName: string;
  title: string;
  description: string;
  category: string;
  price: number;
  priceUnit?: string;
  location: string;
  rating: number;
  reviewCount: number;
  images: string[];
  features: string[];
  availability?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface BookingData {
  id: string;
  clientId: string;
  vendorId: string;
  serviceId: string;
  vendor: {
    name: string;
    businessName?: string;
    avatar?: string;
    email: string;
  };
  service: {
    title: string;
    category: string;
  };
  eventDate: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  budget: number;
  createdAt: string;
  updatedAt: string;
}