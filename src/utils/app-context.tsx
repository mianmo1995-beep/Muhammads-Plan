import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './supabase/auth-context';
import { api } from './api';

interface Event {
  id: string;
  name: string;
  type: 'wedding' | 'birthday' | 'corporate' | 'anniversary' | 'graduation' | 'other';
  date: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  progress: number;
  budget: number;
  spent: number;
  guestCount: number;
  image?: string;
  location?: string;
  vendorCount?: number;
  taskCount?: number;
  completedTasks?: number;
  createdAt: string;
  updatedAt: string;
}

interface Service {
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

interface Guest {
  id: string;
  name: string;
  email: string;
  phone?: string;
  rsvpStatus: 'pending' | 'confirmed' | 'declined';
  plusOne: boolean;
  guestCount: number;
  dietaryRestrictions?: string;
  group: string;
  inviteSent: boolean;
  checkedIn: boolean;
  eventId?: string;
  address?: string;
  notes?: string;
}

interface Package {
  id: string;
  name: string;
  description: string;
  services: string[];
  totalPrice: number;
  discountPercent?: number;
  vendor?: {
    id: string;
    name: string;
    avatar?: string;
  };
  selected: boolean;
}

interface Review {
  id: string;
  serviceId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  featuredImage: string;
  author: {
    name: string;
    avatar?: string;
    bio: string;
  };
  publishedAt: string;
  createdAt: string;
  viewCount: number;
  featured: boolean;
}

interface PortfolioItem {
  id: string;
  vendorId: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  eventType: string;
  createdAt: string;
}

interface VendorAnalytics {
  totalServices: number;
  totalBookings: number;
  monthlyBookings: number;
  totalRevenue: number;
  avgRating: number;
  totalReviews: number;
  recentBookings: any[];
  recentReviews: any[];
}

interface AppContextType {
  // Events
  events: Event[];
  currentEventId: string | null;
  currentEvent: Event | null;
  loading: boolean;
  error: string | null;
  
  // Event Management
  loadEvents: () => Promise<void>;
  createEvent: (eventData: Partial<Event>) => Promise<Event | null>;
  updateEvent: (eventId: string, updates: Partial<Event>) => Promise<void>;
  setCurrentEvent: (eventId: string) => void;
  
  // Services
  services: Service[];
  selectedServices: Service[];
  loadServices: (filters?: any) => Promise<void>;
  selectService: (service: Service) => void;
  deselectService: (serviceId: string) => void;
  
  // Reviews
  reviews: Review[];
  loadReviews: (serviceId: string) => Promise<void>;
  createReview: (reviewData: Partial<Review>) => Promise<void>;
  
  // Blog
  blogPosts: BlogPost[];
  currentBlogPost: BlogPost | null;
  loadBlogPosts: (category?: string) => Promise<void>;
  loadBlogPost: (id: string) => Promise<void>;
  
  // Portfolio
  portfolioItems: PortfolioItem[];
  loadPortfolio: (vendorId: string) => Promise<void>;
  addPortfolioItem: (item: Partial<PortfolioItem>) => Promise<void>;
  
  // Analytics (for vendors)
  vendorAnalytics: VendorAnalytics | null;
  loadVendorAnalytics: () => Promise<void>;
  
  // Packages
  packages: Package[];
  selectedPackages: Package[];
  loadPackages: () => Promise<void>;
  selectPackage: (packageId: string) => void;
  deselectPackage: (packageId: string) => void;
  
  // Guests
  guests: Guest[];
  loadGuests: (eventId?: string) => Promise<void>;
  addGuest: (guest: Omit<Guest, 'id'>) => Promise<void>;
  updateGuest: (guestId: string, updates: Partial<Guest>) => Promise<void>;
  removeGuest: (guestId: string) => Promise<void>;
  
  // Utility functions
  clearError: () => void;
  refetchAll: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, session } = useAuth();
  
  // State - simplified to prevent infinite loops
  const [events, setEvents] = useState<Event[]>([]);
  const [currentEventId, setCurrentEventId] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackages, setSelectedPackages] = useState<Package[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [currentBlogPost, setCurrentBlogPost] = useState<BlogPost | null>(null);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [vendorAnalytics, setVendorAnalytics] = useState<VendorAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Computed values with null safety
  const currentEvent = events.find(e => e?.id === currentEventId) || null;

  // Pakistani localized fallback data - only used when API is completely unavailable
  const pakistaniFallbackServices: Service[] = useMemo(() => [
    {
      id: 'service-pak-1',
      vendorId: 'vendor-pak-1',
      vendorName: 'Zara Malik Photography Studio',
      title: 'Complete Wedding Photography Package',
      description: 'Professional Pakistani wedding photography covering Mehendi, Baraat, and Valima functions with traditional and modern styles.',
      category: 'Photography',
      price: 275000, // PKR
      location: 'Defence, Karachi, Sindh',
      rating: 4.9,
      reviewCount: 142,
      images: [
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Mehendi & Baraat coverage', 'Traditional + candid shots', 'Digital gallery', '300+ edited photos'],
      availability: ['2024-08-15', '2024-09-20', '2024-10-12'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'service-pak-2',
      vendorId: 'vendor-pak-2',
      vendorName: 'Royal Garden Marquee & Events',
      title: 'Premium Garden Wedding Venue',
      description: 'Elegant outdoor garden venue in DHA Lahore, perfect for traditional Pakistani weddings with beautiful lawn and banquet facilities.',
      category: 'Venue',
      price: 485000, // PKR
      location: 'DHA Phase 5, Lahore, Punjab',
      rating: 4.8,
      reviewCount: 96,
      images: [
        'https://images.unsplash.com/photo-1519167758481-83f29c1fe8af?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Large garden lawn', 'AC banquet hall', 'Bridal room', 'Generator backup'],
      availability: ['2024-08-25', '2024-09-30', '2024-10-15'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ], []);

  // Event Management
  const loadEvents = useCallback(async () => {
    if (!session?.access_token) {
      console.log('No session available for loading events');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const response = await api.getEvents(session.access_token);
      
      if (response.success && response.data) {
        // Filter out any null/undefined events and ensure all have valid IDs
        const validEvents = Array.isArray(response.data) 
          ? response.data.filter(event => event && event.id && typeof event.id === 'string')
          : [];
        
        setEvents(validEvents);
        
        // Set current event if none is selected and we have valid events
        if (!currentEventId && validEvents.length > 0 && validEvents[0]?.id) {
          setCurrentEventId(validEvents[0].id);
        }
      } else {
        console.error('Failed to load events:', response.error);
        setError('Failed to load events');
        setEvents([]); // Set empty array on error
      }
    } catch (err) {
      console.error('Load events error:', err);
      setError('Failed to load events');
      setEvents([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [session?.access_token, currentEventId]);

  const createEvent = useCallback(async (eventData: Partial<Event>): Promise<Event | null> => {
    if (!session?.access_token) {
      setError('Authentication required to create events');
      return null;
    }
    
    try {
      setLoading(true);
      setError(null);
      const response = await api.createEvent(eventData, session.access_token);
      
      if (response.success && response.data) {
        const newEvent = response.data;
        setEvents(prev => [newEvent, ...prev]);
        setCurrentEventId(newEvent.id);
        return newEvent;
      } else {
        setError(response.error || 'Failed to create event');
        return null;
      }
    } catch (err) {
      setError('Failed to create event');
      console.error('Create event error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  const updateEvent = useCallback(async (eventId: string, updates: Partial<Event>) => {
    if (!session?.access_token) {
      setError('Authentication required to update events');
      return;
    }
    
    try {
      const response = await api.updateEvent(eventId, updates, session.access_token);
      
      if (response.success && response.data) {
        setEvents(prev => prev.map(event => 
          event.id === eventId ? { ...event, ...response.data } : event
        ));
      } else {
        setError(response.error || 'Failed to update event');
      }
    } catch (err) {
      setError('Failed to update event');
      console.error('Update event error:', err);
    }
  }, [session?.access_token]);

  const setCurrentEvent = useCallback((eventId: string) => {
    setCurrentEventId(eventId);
    setError(null);
  }, []);

  // Services Management
  const loadServices = useCallback(async (filters?: any) => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to load from API first, fall back to mock data
      const response = await api.getPublicServices(filters);
      
      if (response.success && response.data && Array.isArray(response.data)) {
        setServices(response.data);
        console.log(`Loaded ${response.data.length} services from API`);
      } else {
        console.warn('API returned no data or failed, using Pakistani fallback services');
        setServices(pakistaniFallbackServices);
      }
    } catch (err) {
      console.error('Load services error:', err);
      console.log('Using Pakistani fallback services due to API error');
      setServices(pakistaniFallbackServices);
    } finally {
      setLoading(false);
    }
  }, [pakistaniFallbackServices]);

  const selectService = useCallback((service: Service) => {
    setSelectedServices(prev => {
      const exists = prev.find(s => s.id === service.id);
      if (exists) return prev;
      return [...prev, service];
    });
  }, []);

  const deselectService = useCallback((serviceId: string) => {
    setSelectedServices(prev => prev.filter(s => s.id !== serviceId));
  }, []);

  // Packages Management
  const loadPackages = useCallback(async () => {
    // Mock packages for now - replace with real API
    const mockPackages: Package[] = [
      {
        id: 'package-1',
        name: 'Complete Wedding Package',
        description: 'Photography + Venue + Catering',
        services: ['service-1', 'service-2', 'service-3'],
        totalPrice: 12000,
        discountPercent: 15,
        vendor: { id: 'vendor-1', name: 'Premium Weddings' },
        selected: false
      },
      {
        id: 'package-2',
        name: 'Photography & DJ Bundle',
        description: 'Professional photos and entertainment',
        services: ['service-1', 'service-4'],
        totalPrice: 3500,
        discountPercent: 10,
        vendor: { id: 'vendor-2', name: 'Event Specialists' },
        selected: false
      }
    ];
    
    setPackages(mockPackages);
  }, []);

  const selectPackage = useCallback((packageId: string) => {
    setPackages(prev => prev.map(pkg => 
      pkg.id === packageId ? { ...pkg, selected: true } : pkg
    ));
    
    const selectedPackage = packages.find(pkg => pkg.id === packageId);
    if (selectedPackage) {
      setSelectedPackages(prev => {
        const exists = prev.find(p => p.id === packageId);
        if (exists) return prev;
        return [...prev, { ...selectedPackage, selected: true }];
      });
    }
  }, [packages]);

  const deselectPackage = useCallback((packageId: string) => {
    setPackages(prev => prev.map(pkg => 
      pkg.id === packageId ? { ...pkg, selected: false } : pkg
    ));
    setSelectedPackages(prev => prev.filter(p => p.id !== packageId));
  }, []);

  // Guests Management
  const loadGuests = useCallback(async (eventId?: string) => {
    // Mock guests for now - replace with real API
    const mockGuests: Guest[] = [
      {
        id: 'guest-1',
        name: 'Jennifer Smith',
        email: 'jennifer@email.com',
        phone: '+1 (555) 123-4567',
        rsvpStatus: 'confirmed',
        plusOne: true,
        guestCount: 2,
        dietaryRestrictions: 'Vegetarian',
        group: 'family',
        inviteSent: true,
        checkedIn: false,
        eventId: eventId || currentEventId || undefined,
        address: '123 Main St, City, State',
        notes: 'VIP guest'
      },
      {
        id: 'guest-2',
        name: 'David Johnson',
        email: 'david.j@email.com',
        rsvpStatus: 'confirmed',
        plusOne: false,
        guestCount: 1,
        group: 'friends',
        inviteSent: true,
        checkedIn: false,
        eventId: eventId || currentEventId || undefined
      },
      {
        id: 'guest-3',
        name: 'Sarah Wilson',
        email: 'sarah.wilson@email.com',
        phone: '+1 (555) 987-6543',
        rsvpStatus: 'pending',
        plusOne: true,
        guestCount: 1,
        group: 'work',
        inviteSent: true,
        checkedIn: false,
        eventId: eventId || currentEventId || undefined
      }
    ];
    
    setGuests(mockGuests);
  }, [currentEventId]);

  const addGuest = useCallback(async (guestData: Omit<Guest, 'id'>) => {
    const newGuest: Guest = {
      ...guestData,
      id: `guest-${Date.now()}`,
      eventId: guestData.eventId || currentEventId || undefined
    };
    
    setGuests(prev => [...prev, newGuest]);
  }, [currentEventId]);

  const updateGuest = useCallback(async (guestId: string, updates: Partial<Guest>) => {
    setGuests(prev => prev.map(guest => 
      guest.id === guestId ? { ...guest, ...updates } : guest
    ));
  }, []);

  const removeGuest = useCallback(async (guestId: string) => {
    setGuests(prev => prev.filter(guest => guest.id !== guestId));
  }, []);

  // Simplified stub implementations to prevent infinite loops
  const loadReviews = useCallback(async (serviceId: string) => {
    // Stub implementation - will be enhanced later
    console.log('loadReviews called with serviceId:', serviceId);
  }, []);

  const createReview = useCallback(async (reviewData: Partial<Review>) => {
    // Stub implementation - will be enhanced later
    console.log('createReview called with data:', reviewData);
  }, []);

  const loadBlogPosts = useCallback(async (category?: string) => {
    // Stub implementation - will be enhanced later
    console.log('loadBlogPosts called with category:', category);
  }, []);

  const loadBlogPost = useCallback(async (id: string) => {
    // Stub implementation - will be enhanced later
    console.log('loadBlogPost called with id:', id);
  }, []);

  const loadPortfolio = useCallback(async (vendorId: string) => {
    // Stub implementation - will be enhanced later
    console.log('loadPortfolio called with vendorId:', vendorId);
  }, []);

  const addPortfolioItem = useCallback(async (item: Partial<PortfolioItem>) => {
    // Stub implementation - will be enhanced later
    console.log('addPortfolioItem called with item:', item);
  }, []);

  const loadVendorAnalytics = useCallback(async () => {
    // Stub implementation - will be enhanced later
    console.log('loadVendorAnalytics called');
  }, []);

  // Utility functions
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const refetchAll = useCallback(async () => {
    await Promise.all([
      user && session ? loadEvents() : Promise.resolve(),
      loadServices(),
      loadPackages(),
      loadGuests(currentEventId)
    ]);
  }, [loadEvents, loadServices, loadPackages, loadGuests, currentEventId, user, session]);

  // Load initial data
  useEffect(() => {
    // Always load public data
    loadServices();
    loadPackages();
    
    // Only load user-specific data if authenticated
    if (user && session) {
      loadEvents();
    }
  }, [user, session, loadServices, loadPackages, loadEvents]);

  // Load guests when current event changes
  useEffect(() => {
    if (currentEventId) {
      loadGuests(currentEventId);
    }
  }, [currentEventId, loadGuests]);

  const value: AppContextType = {
    // Events
    events,
    currentEventId,
    currentEvent,
    loading,
    error,
    
    // Event Management
    loadEvents,
    createEvent,
    updateEvent,
    setCurrentEvent,
    
    // Services
    services,
    selectedServices,
    loadServices,
    selectService,
    deselectService,
    
    // Reviews
    reviews,
    loadReviews,
    createReview,
    
    // Blog
    blogPosts,
    currentBlogPost,
    loadBlogPosts,
    loadBlogPost,
    
    // Portfolio
    portfolioItems,
    loadPortfolio,
    addPortfolioItem,
    
    // Analytics
    vendorAnalytics,
    loadVendorAnalytics,
    
    // Packages
    packages,
    selectedPackages,
    loadPackages,
    selectPackage,
    deselectPackage,
    
    // Guests
    guests,
    loadGuests,
    addGuest,
    updateGuest,
    removeGuest,
    
    // Utility functions
    clearError,
    refetchAll
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};