import { Hono } from 'npm:hono@3';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const app = new Hono();

// Middleware
app.use('*', logger(console.log));
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
}));

// Enhanced Auth middleware with security improvements
async function requireAuth(c: any, next: any) {
  try {
    const authHeader = c.req.header('Authorization');
    const requestId = c.req.header('X-Request-ID') || 'unknown';
    
    // Enhanced logging for security monitoring
    console.log(`Auth check for request ${requestId}: ${authHeader ? 'Token present' : 'No token'}`);
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.warn(`Unauthorized access attempt from ${c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'}`);
      return c.json({ error: 'Authentication required', code: 'AUTH_REQUIRED' }, 401);
    }
    
    const token = authHeader.split(' ')[1];
    
    // Basic token validation
    if (!token || token.length < 10 || !token.includes('.')) {
      console.warn(`Invalid token format in request ${requestId}`);
      return c.json({ error: 'Invalid token format', code: 'INVALID_TOKEN' }, 401);
    }
    
    // Check token with timeout
    const authPromise = supabase.auth.getUser(token);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Auth timeout')), 5000)
    );
    
    const { data: { user }, error } = await Promise.race([authPromise, timeoutPromise]) as any;
    
    if (error || !user) {
      console.warn(`Token validation failed for request ${requestId}:`, error?.message);
      return c.json({ 
        error: 'Invalid or expired token', 
        code: 'TOKEN_INVALID' 
      }, 401);
    }
    
    // Additional user validation
    if (!user.id || !user.email) {
      console.error(`Incomplete user data in request ${requestId}`);
      return c.json({ error: 'Invalid user data', code: 'USER_INVALID' }, 401);
    }
    
    c.set('user', user);
    c.set('requestId', requestId);
    await next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return c.json({ 
      error: 'Authentication failed', 
      code: 'AUTH_ERROR' 
    }, 500);
  }
}

// Initialize mock data on startup
async function initializeMockData() {
  try {
    console.log('Checking for existing services...');
    const existingServices = await kv.getByPrefix('service:');
    
    if (existingServices.length === 0) {
      console.log('No services found, initializing mock data...');
      
      const mockServices = [
        {
          id: 'service-1',
          vendorId: 'vendor-1',
          vendorName: 'Zara Malik Photography Studio',
          title: 'Complete Wedding Photography Package',
          description: 'Professional Pakistani wedding photography covering Mehendi, Baraat, and Valima functions with 10+ hours coverage.',
          category: 'Photography',
          price: 275000,
          priceUnit: 'per event',
          location: 'Defence, Karachi, Sindh',
          rating: 4.9,
          reviewCount: 142,
          images: [
            'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=300&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=300&fit=crop&auto=format'
          ],
          features: ['Mehendi & Baraat coverage', 'Traditional + candid shots', 'Digital gallery', '300+ edited photos', 'Same-day highlights'],
          availability: ['2024-08-15', '2024-09-20', '2024-10-12'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'service-2',
          vendorId: 'vendor-2',
          vendorName: 'Royal Garden Marquee & Events',
          title: 'Premium Garden Wedding Venue',
          description: 'Elegant outdoor garden venue in DHA Lahore, perfect for traditional Pakistani weddings with beautiful lawn and banquet facilities.',
          category: 'Venue',
          price: 485000,
          priceUnit: 'per day',
          location: 'DHA Phase 5, Lahore, Punjab',
          rating: 4.8,
          reviewCount: 96,
          images: [
            'https://images.unsplash.com/photo-1519167758481-83f29c1fe8af?w=400&h=300&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=300&fit=crop&auto=format'
          ],
          features: ['Large garden lawn', 'AC banquet hall', 'Bridal room', 'Catering kitchen', 'Valet parking', 'Generator backup'],
          capacity: 200,
          availability: ['2024-08-25', '2024-09-30', '2024-10-15'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'service-3',
          vendorId: 'vendor-3',
          vendorName: 'Taste of Pakistan Catering',
          title: 'Premium Desi Wedding Catering',
          description: 'Authentic Pakistani cuisine featuring traditional wedding menu with biryani, karahi, and continental dishes. Serving Islamabad & Rawalpindi.',
          category: 'Catering',
          price: 2800,
          priceUnit: 'per person',
          location: 'F-7 Markaz, Islamabad, Federal Capital',
          rating: 4.7,
          reviewCount: 168,
          images: [
            'https://images.unsplash.com/photo-1555244162-803834f70033?w=400&h=300&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=300&fit=crop&auto=format'
          ],
          features: ['Chicken Biryani & Pulao', 'Mutton Karahi & BBQ', 'Vegetarian options', 'Live cooking stations', 'Crockery & cutlery', 'Professional waiters'],
          minGuests: 75,
          maxGuests: 300,
          availability: ['2024-08-01', '2024-09-15', '2024-10-20'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'service-4',
          vendorId: 'vendor-4',
          vendorName: 'Desi Beats Music & Entertainment',
          title: 'Traditional & Modern Wedding DJ',
          description: 'Complete entertainment package with Punjabi, Urdu classics, and modern hits. Professional DJ with dhol players and LED lighting.',
          category: 'Music & DJ',
          price: 135000,
          priceUnit: 'per event',
          location: 'Saddar, Rawalpindi, Punjab',
          rating: 4.6,
          reviewCount: 84,
          images: [
            'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1571266028243-bc9dd13fb7eb?w=400&h=300&fit=crop&auto=format'
          ],
          features: ['Punjabi & Urdu music library', 'Live dhol performance', 'LED stage lighting', 'Professional MC', 'Wireless microphones', 'Backup equipment'],
          availability: ['2024-08-05', '2024-09-12', '2024-10-18'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'service-5',
          vendorId: 'vendor-5',
          vendorName: 'Gulshan Flowers & Traditional Decor',
          title: 'Pakistani Wedding Flowers & Decoration',
          description: 'Traditional Pakistani wedding decoration with fresh genda, rose, and jasmine flowers. Specializing in mehendi and baraat setups.',
          category: 'Decoration',
          price: 95000,
          priceUnit: 'per event',
          location: 'D-Ground, Faisalabad, Punjab',
          rating: 4.8,
          reviewCount: 127,
          images: [
            'https://images.unsplash.com/photo-1462804993656-fac4ff489837?w=400&h=300&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1520637836862-4d197d17c2a4?w=400&h=300&fit=crop&auto=format'
          ],
          features: ['Genda & rose garlands', 'Mehendi stage decoration', 'Bridal car decoration', 'Fresh flower arrangements', 'Traditional Pakistani themes', 'Setup & cleanup'],
          availability: ['2024-08-20', '2024-09-25', '2024-10-30'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'service-6',
          vendorId: 'vendor-6',
          vendorName: 'Sana\'s Mehendi Art Studio',
          title: 'Professional Bridal Mehendi Service',
          description: 'Intricate bridal and family mehendi designs with natural henna. Serving Lahore and surrounding areas.',
          category: 'Mehndi Artist',
          price: 15000,
          priceUnit: 'per design',
          location: 'Gulberg, Lahore, Punjab',
          rating: 4.9,
          reviewCount: 203,
          images: [
            'https://images.unsplash.com/photo-1582991129778-5b6fd30a0d4c?w=400&h=300&fit=crop&auto=format',
            'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&auto=format'
          ],
          features: ['Bridal full hand designs', 'Arabic & Pakistani patterns', 'Natural henna paste', 'Family mehendi packages', 'Home service available'],
          availability: ['2024-08-10', '2024-09-05', '2024-10-08'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      for (const service of mockServices) {
        await kv.set(`service:${service.id}`, service);
      }
      
      console.log('Mock services initialized successfully');
      
      // Initialize blog posts if none exist
      const existingPosts = await kv.getByPrefix('blog:');
      if (existingPosts.length === 0) {
        console.log('Initializing blog posts...');
        
        const mockBlogPosts = [
          {
            id: 'blog-1',
            title: 'Pakistani Wedding Planning Guide: Traditional Customs & Modern Trends',
            slug: 'pakistani-wedding-planning-guide',
            excerpt: 'Complete guide to planning a Pakistani wedding covering traditional customs, modern trends, and essential vendors.',
            content: 'Pakistani weddings are vibrant celebrations filled with rich traditions...',
            category: 'Wedding Planning',
            tags: ['pakistani wedding', 'planning', 'traditions', 'customs'],
            featuredImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&h=600&fit=crop',
            author: {
              name: 'Ayesha Khan',
              avatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=100&h=100&fit=crop',
              bio: 'Wedding Planning Expert'
            },
            publishedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            viewCount: 245,
            featured: true
          },
          {
            id: 'blog-2',
            title: 'Top 10 Wedding Venues in Karachi: From Gardens to Banquets',
            slug: 'top-wedding-venues-karachi',
            excerpt: 'Discover the most beautiful wedding venues in Karachi, from outdoor gardens to luxury banquet halls.',
            content: 'Karachi offers stunning wedding venues for every budget and style...',
            category: 'Venues',
            tags: ['karachi', 'venues', 'wedding halls', 'gardens'],
            featuredImage: 'https://images.unsplash.com/photo-1519167758481-83f29c1fe8af?w=800&h=600&fit=crop',
            author: {
              name: 'Ahmed Ali',
              avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
              bio: 'Venue Specialist'
            },
            publishedAt: new Date(Date.now() - 86400000).toISOString(),
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            viewCount: 189,
            featured: false
          },
          {
            id: 'blog-3',
            title: 'Mehendi Design Trends 2024: Traditional vs Modern Styles',
            slug: 'mehendi-design-trends-2024',
            excerpt: 'Latest mehendi design trends combining traditional Pakistani patterns with modern artistic elements.',
            content: 'Mehendi art continues to evolve with new trends and techniques...',
            category: 'Beauty & Style',
            tags: ['mehendi', 'henna', 'design trends', '2024'],
            featuredImage: 'https://images.unsplash.com/photo-1582991129778-5b6fd30a0d4c?w=800&h=600&fit=crop',
            author: {
              name: 'Fatima Sheikh',
              avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
              bio: 'Mehendi Artist & Beauty Expert'
            },
            publishedAt: new Date(Date.now() - 172800000).toISOString(),
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            viewCount: 156,
            featured: true
          }
        ];
        
        for (const post of mockBlogPosts) {
          await kv.set(`blog:${post.id}`, post);
        }
        
        console.log('Mock blog posts initialized successfully');
      }
    } else {
      console.log(`Found ${existingServices.length} existing services, skipping initialization`);
    }
  } catch (error) {
    console.error('Error initializing mock data:', error);
  }
}

// Health check
app.get('/make-server-7e25cd44/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Enhanced Auth endpoints with security improvements
app.post('/make-server-7e25cd44/auth/signup', async (c) => {
  const requestId = c.req.header('X-Request-ID') || crypto.randomUUID();
  
  try {
    const requestBody = await c.req.json();
    const { email, password, userData = {} } = requestBody;
    
    console.log(`Signup attempt ${requestId} for email: ${email?.substring(0, 3)}***`);
    
    // Enhanced validation
    if (!email || typeof email !== 'string' || !email.includes('@') || email.length < 5) {
      console.warn(`Invalid email format in signup ${requestId}`);
      return c.json({ 
        error: 'Please enter a valid email address',
        code: 'INVALID_EMAIL' 
      }, 400);
    }
    
    if (!password || typeof password !== 'string' || password.length < 8) {
      console.warn(`Weak password in signup ${requestId}`);
      return c.json({ 
        error: 'Password must be at least 8 characters long',
        code: 'WEAK_PASSWORD' 
      }, 400);
    }
    
    // Rate limiting check (basic implementation)
    const rateLimitKey = `rate_limit:signup:${email}`;
    const existingAttempts = await kv.get(rateLimitKey) || 0;
    if (existingAttempts >= 5) {
      console.warn(`Rate limit exceeded for signup ${requestId}`);
      return c.json({ 
        error: 'Too many signup attempts. Please try again later.',
        code: 'RATE_LIMITED' 
      }, 429);
    }
    
    // Sanitize user data
    const sanitizedUserData = {
      firstName: userData.firstName?.toString().trim().substring(0, 50) || '',
      lastName: userData.lastName?.toString().trim().substring(0, 50) || '',
      role: ['vendor', 'client', 'admin'].includes(userData.role) ? userData.role : null,
      phone: userData.phone?.toString().replace(/[^\d+\-\s()]/g, '').substring(0, 20) || '',
      location: userData.location?.toString().trim().substring(0, 100) || '',
      businessName: userData.businessName?.toString().trim().substring(0, 100) || ''
    };
    
    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email: email.toLowerCase().trim(),
      password,
      user_metadata: sanitizedUserData,
      email_confirm: true // Auto-confirm since email server not configured
    });
    
    if (error) {
      console.error(`Signup error ${requestId}:`, error.message);
      
      // Increment rate limit counter
      await kv.set(rateLimitKey, existingAttempts + 1);
      
      // Handle specific Supabase errors
      if (error.message.includes('already registered')) {
        return c.json({ 
          error: 'An account with this email already exists',
          code: 'EMAIL_EXISTS' 
        }, 409);
      }
      
      return c.json({ 
        error: error.message,
        code: 'SIGNUP_FAILED' 
      }, 400);
    }
    
    // Create initial profile with enhanced data
    if (data.user) {
      const profile = {
        id: data.user.id,
        email: email.toLowerCase().trim(),
        firstName: sanitizedUserData.firstName,
        lastName: sanitizedUserData.lastName,
        role: sanitizedUserData.role,
        avatar: null,
        phone: sanitizedUserData.phone,
        location: sanitizedUserData.location,
        businessName: sanitizedUserData.businessName,
        onboardingComplete: false,
        verified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        signupSource: 'web',
        settings: {
          notifications: {
            email: true,
            sms: false,
            push: true,
            marketing: false
          },
          privacy: {
            showEmail: false,
            showPhone: false,
            showLocation: true
          }
        }
      };
      
      await kv.set(`profile:${data.user.id}`, profile);
      console.log(`Profile created for user ${data.user.id} in request ${requestId}`);
    }
    
    // Clear rate limit on successful signup
    await kv.del(rateLimitKey);
    
    return c.json({ data, error: null });
  } catch (error) {
    console.error(`Signup catch error ${requestId}:`, error);
    return c.json({ 
      error: 'Account creation failed. Please try again.',
      code: 'SIGNUP_ERROR' 
    }, 500);
  }
});

// Profile endpoints
app.get('/make-server-7e25cd44/profile', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const profile = await kv.get(`profile:${user.id}`);
    
    if (!profile) {
      // Create default profile
      const defaultProfile = {
        id: user.id,
        email: user.email,
        firstName: '',
        lastName: '',
        role: null,
        avatar: null,
        phone: '',
        location: '',
        businessName: '',
        onboardingComplete: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await kv.set(`profile:${user.id}`, defaultProfile);
      return c.json(defaultProfile);
    }
    
    return c.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

app.put('/make-server-7e25cd44/profile', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const updates = await c.req.json();
    
    const existingProfile = await kv.get(`profile:${user.id}`) || {};
    const updatedProfile = {
      ...existingProfile,
      ...updates,
      id: user.id,
      email: user.email,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`profile:${user.id}`, updatedProfile);
    return c.json(updatedProfile);
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Event endpoints
app.get('/make-server-7e25cd44/events', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const events = await kv.getByPrefix(`event:${user.id}:`);
    return c.json(events.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get events error:', error);
    return c.json({ error: 'Failed to get events' }, 500);
  }
});

app.post('/make-server-7e25cd44/events', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const eventData = await c.req.json();
    
    const eventId = crypto.randomUUID();
    const event = {
      id: eventId,
      userId: user.id,
      ...eventData,
      status: 'planning',
      progress: 0,
      spent: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`event:${user.id}:${eventId}`, event);
    return c.json(event);
  } catch (error) {
    console.error('Create event error:', error);
    return c.json({ error: 'Failed to create event' }, 500);
  }
});

app.put('/make-server-7e25cd44/events/:id', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const eventId = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(`event:${user.id}:${eventId}`);
    if (!existing) {
      return c.json({ error: 'Event not found' }, 404);
    }
    
    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`event:${user.id}:${eventId}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error('Update event error:', error);
    return c.json({ error: 'Failed to update event' }, 500);
  }
});

// Service endpoints
app.get('/make-server-7e25cd44/services', async (c) => {
  try {
    const { category, location, search, limit = 20 } = c.req.query();
    
    // Get all vendor services
    const services = await kv.getByPrefix('service:');
    let filteredServices = services.map(item => item.value);
    
    // Apply filters
    if (category && category !== 'all') {
      filteredServices = filteredServices.filter(service => 
        service.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    if (location) {
      filteredServices = filteredServices.filter(service => 
        service.location?.toLowerCase().includes(location.toLowerCase())
      );
    }
    
    if (search) {
      const searchLower = search.toLowerCase();
      filteredServices = filteredServices.filter(service => 
        service.title.toLowerCase().includes(searchLower) ||
        service.description.toLowerCase().includes(searchLower) ||
        service.vendorName.toLowerCase().includes(searchLower)
      );
    }
    
    // Sort by rating and limit results
    filteredServices = filteredServices
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, parseInt(limit));
    
    return c.json(filteredServices);
  } catch (error) {
    console.error('Get services error:', error);
    return c.json({ error: 'Failed to get services' }, 500);
  }
});

app.post('/make-server-7e25cd44/services', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const serviceData = await c.req.json();
    
    // Verify user is a vendor
    const profile = await kv.get(`profile:${user.id}`);
    if (!profile || profile.role !== 'vendor') {
      return c.json({ error: 'Only vendors can create services' }, 403);
    }
    
    const serviceId = crypto.randomUUID();
    const service = {
      id: serviceId,
      vendorId: user.id,
      vendorName: `${profile.firstName} ${profile.lastName}`.trim() || profile.businessName,
      ...serviceData,
      rating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`service:${serviceId}`, service);
    return c.json(service);
  } catch (error) {
    console.error('Create service error:', error);
    return c.json({ error: 'Failed to create service' }, 500);
  }
});

// Bookings
app.get('/make-server-7e25cd44/bookings', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const profile = await kv.get(`profile:${user.id}`);
    
    let bookings;
    if (profile?.role === 'vendor') {
      bookings = await kv.getByPrefix(`booking:vendor:${user.id}:`);
    } else {
      bookings = await kv.getByPrefix(`booking:client:${user.id}:`);
    }
    
    return c.json(bookings.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get bookings error:', error);
    return c.json({ error: 'Failed to get bookings' }, 500);
  }
});

app.post('/make-server-7e25cd44/bookings', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const bookingData = await c.req.json();
    
    const service = await kv.get(`service:${bookingData.serviceId}`);
    if (!service) {
      return c.json({ error: 'Service not found' }, 404);
    }
    
    const vendorProfile = await kv.get(`profile:${service.vendorId}`);
    const bookingId = crypto.randomUUID();
    const booking = {
      id: bookingId,
      clientId: user.id,
      vendorId: service.vendorId,
      serviceId: service.id,
      service: {
        title: service.title,
        category: service.category
      },
      vendor: {
        name: (vendorProfile?.firstName || '') + ' ' + (vendorProfile?.lastName || ''),
        businessName: vendorProfile?.businessName,
        email: vendorProfile?.email,
        avatar: vendorProfile?.avatar
      },
      ...bookingData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`booking:client:${user.id}:${bookingId}`, booking);
    await kv.set(`booking:vendor:${service.vendorId}:${bookingId}`, booking);
    await kv.set(`booking:${bookingId}`, booking);
    
    return c.json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

app.put('/make-server-7e25cd44/bookings/:id', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const bookingId = c.req.param('id');
    const updates = await c.req.json();
    
    const booking = await kv.get(`booking:${bookingId}`);
    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }
    
    // Check authorization
    if (booking.clientId !== user.id && booking.vendorId !== user.id) {
      return c.json({ error: 'Unauthorized' }, 403);
    }
    
    const updated = {
      ...booking,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    // Update all copies
    await kv.set(`booking:client:${booking.clientId}:${bookingId}`, updated);
    await kv.set(`booking:vendor:${booking.vendorId}:${bookingId}`, updated);
    await kv.set(`booking:${bookingId}`, updated);
    
    return c.json(updated);
  } catch (error) {
    console.error('Update booking error:', error);
    return c.json({ error: 'Failed to update booking' }, 500);
  }
});

// Tasks
app.get('/make-server-7e25cd44/tasks', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { eventId } = c.req.query();
    
    const prefix = eventId ? `task:${user.id}:${eventId}:` : `task:${user.id}:`;
    const tasks = await kv.getByPrefix(prefix);
    
    return c.json(tasks.map(item => item.value).sort((a, b) => 
      new Date(a.dueDate || a.createdAt).getTime() - new Date(b.dueDate || b.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get tasks error:', error);
    return c.json({ error: 'Failed to get tasks' }, 500);
  }
});

app.post('/make-server-7e25cd44/tasks', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const taskData = await c.req.json();
    
    const taskId = crypto.randomUUID();
    const task = {
      id: taskId,
      userId: user.id,
      ...taskData,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const key = taskData.eventId 
      ? `task:${user.id}:${taskData.eventId}:${taskId}`
      : `task:${user.id}:${taskId}`;
    
    await kv.set(key, task);
    return c.json(task);
  } catch (error) {
    console.error('Create task error:', error);
    return c.json({ error: 'Failed to create task' }, 500);
  }
});

app.put('/make-server-7e25cd44/tasks/:id', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const taskId = c.req.param('id');
    const updates = await c.req.json();
    
    // Find the task (could be with or without eventId)
    const tasksWithEvent = await kv.getByPrefix(`task:${user.id}:`);
    const taskItem = tasksWithEvent.find(item => item.value.id === taskId);
    
    if (!taskItem) {
      return c.json({ error: 'Task not found' }, 404);
    }
    
    const updated = {
      ...taskItem.value,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(taskItem.key, updated);
    return c.json(updated);
  } catch (error) {
    console.error('Update task error:', error);
    return c.json({ error: 'Failed to update task' }, 500);
  }
});

// Conversations
app.get('/make-server-7e25cd44/conversations', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const conversations = await kv.getByPrefix(`userconversation:${user.id}:`);
    
    // Get full conversation details
    const fullConversations = await Promise.all(
      conversations.map(async (item) => {
        const conversation = await kv.get(`conversation:${item.value.conversationId}`);
        return conversation;
      })
    );
    
    return c.json(fullConversations.filter(Boolean).sort((a, b) => 
      new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get conversations error:', error);
    return c.json({ error: 'Failed to get conversations' }, 500);
  }
});

app.post('/make-server-7e25cd44/conversations', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { participantId, initialMessage } = await c.req.json();
    
    if (!participantId) {
      return c.json({ error: 'Participant ID required' }, 400);
    }
    
    // Check if conversation already exists
    const existingConversations = await kv.getByPrefix(`userconversation:${user.id}:`);
    const existing = existingConversations.find(conv => 
      conv.value.participantId === participantId
    );
    
    if (existing) {
      const conversation = await kv.get(`conversation:${existing.value.conversationId}`);
      return c.json(conversation);
    }
    
    // Create new conversation
    const conversationId = crypto.randomUUID();
    const userProfile = await kv.get(`profile:${user.id}`);
    const participantProfile = await kv.get(`profile:${participantId}`);
    
    const conversation = {
      id: conversationId,
      participants: [
        {
          id: user.id,
          name: `${userProfile?.firstName || ''} ${userProfile?.lastName || ''}`.trim(),
          avatar: userProfile?.avatar
        },
        {
          id: participantId,
          name: `${participantProfile?.firstName || ''} ${participantProfile?.lastName || ''}`.trim(),
          avatar: participantProfile?.avatar
        }
      ],
      lastMessage: initialMessage || '',
      lastMessageTime: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`conversation:${conversationId}`, conversation);
    
    // Create user-conversation mappings
    await kv.set(`userconversation:${user.id}:${conversationId}`, {
      conversationId,
      participantId
    });
    await kv.set(`userconversation:${participantId}:${conversationId}`, {
      conversationId,
      participantId: user.id
    });
    
    return c.json(conversation);
  } catch (error) {
    console.error('Create conversation error:', error);
    return c.json({ error: 'Failed to create conversation' }, 500);
  }
});

// Messages
app.get('/make-server-7e25cd44/messages/:conversationId', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const conversationId = c.req.param('conversationId');
    
    const messages = await kv.getByPrefix(`message:${conversationId}:`);
    return c.json(messages.map(item => item.value).sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    ));
  } catch (error) {
    console.error('Get messages error:', error);
    return c.json({ error: 'Failed to get messages' }, 500);
  }
});

app.post('/make-server-7e25cd44/messages', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const messageData = await c.req.json();
    const profile = await kv.get(`profile:${user.id}`);
    
    const messageId = crypto.randomUUID();
    const message = {
      id: messageId,
      senderId: user.id,
      senderName: `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim(),
      senderAvatar: profile?.avatar,
      ...messageData,
      timestamp: new Date().toISOString()
    };
    
    await kv.set(`message:${messageData.conversationId}:${messageId}`, message);
    
    // Update conversation last message
    const conversation = await kv.get(`conversation:${messageData.conversationId}`) || {};
    const updatedConversation = {
      ...conversation,
      lastMessage: message.content,
      lastMessageTime: message.timestamp,
      updatedAt: message.timestamp
    };
    await kv.set(`conversation:${messageData.conversationId}`, updatedConversation);
    
    return c.json(message);
  } catch (error) {
    console.error('Send message error:', error);
    return c.json({ error: 'Failed to send message' }, 500);
  }
});

// Notifications
app.get('/make-server-7e25cd44/notifications', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const notifications = await kv.getByPrefix(`notification:${user.id}:`);
    
    return c.json(notifications.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get notifications error:', error);
    return c.json({ error: 'Failed to get notifications' }, 500);
  }
});

app.put('/make-server-7e25cd44/notifications/:id/read', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const notificationId = c.req.param('id');
    
    const notification = await kv.get(`notification:${user.id}:${notificationId}`);
    if (!notification) {
      return c.json({ error: 'Notification not found' }, 404);
    }
    
    const updated = {
      ...notification,
      read: true,
      readAt: new Date().toISOString()
    };
    
    await kv.set(`notification:${user.id}:${notificationId}`, updated);
    return c.json(updated);
  } catch (error) {
    console.error('Mark notification read error:', error);
    return c.json({ error: 'Failed to mark notification as read' }, 500);
  }
});

// Notifications routes are handled directly in this file

// Reviews
app.get('/make-server-7e25cd44/reviews/:serviceId', async (c) => {
  try {
    const serviceId = c.req.param('serviceId');
    const reviews = await kv.getByPrefix(`review:${serviceId}:`);
    
    return c.json(reviews.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get reviews error:', error);
    return c.json({ error: 'Failed to get reviews' }, 500);
  }
});

app.post('/make-server-7e25cd44/reviews', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const reviewData = await c.req.json();
    const profile = await kv.get(`profile:${user.id}`);
    
    const reviewId = crypto.randomUUID();
    const review = {
      id: reviewId,
      reviewerId: user.id,
      reviewerName: `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim(),
      reviewerAvatar: profile?.avatar,
      ...reviewData,
      createdAt: new Date().toISOString()
    };
    
    await kv.set(`review:${reviewData.serviceId}:${reviewId}`, review);
    
    // Update service rating
    const service = await kv.get(`service:${reviewData.serviceId}`);
    if (service) {
      const reviews = await kv.getByPrefix(`review:${reviewData.serviceId}:`);
      const allRatings = reviews.map(r => r.value.rating).filter(r => typeof r === 'number');
      if (allRatings.length > 0) {
        const avgRating = allRatings.reduce((a, b) => a + b, 0) / allRatings.length;
        
        const updatedService = {
          ...service,
          rating: Math.round(avgRating * 10) / 10,
          reviewCount: allRatings.length
        };
        
        await kv.set(`service:${reviewData.serviceId}`, updatedService);
      }
    }
    
    return c.json(review);
  } catch (error) {
    console.error('Create review error:', error);
    return c.json({ error: 'Failed to create review' }, 500);
  }
});

// Portfolio endpoints
app.get('/make-server-7e25cd44/portfolio/:vendorId', async (c) => {
  try {
    const vendorId = c.req.param('vendorId');
    const portfolio = await kv.getByPrefix(`portfolio:${vendorId}:`);
    
    return c.json(portfolio.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get portfolio error:', error);
    return c.json({ error: 'Failed to get portfolio' }, 500);
  }
});

app.post('/make-server-7e25cd44/portfolio', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const portfolioData = await c.req.json();
    
    // Verify user is a vendor
    const profile = await kv.get(`profile:${user.id}`);
    if (!profile || profile.role !== 'vendor') {
      return c.json({ error: 'Only vendors can add portfolio items' }, 403);
    }
    
    const portfolioId = crypto.randomUUID();
    const portfolioItem = {
      id: portfolioId,
      vendorId: user.id,
      ...portfolioData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`portfolio:${user.id}:${portfolioId}`, portfolioItem);
    return c.json(portfolioItem);
  } catch (error) {
    console.error('Create portfolio item error:', error);
    return c.json({ error: 'Failed to create portfolio item' }, 500);
  }
});

// Analytics endpoints
app.get('/make-server-7e25cd44/analytics/vendor', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const profile = await kv.get(`profile:${user.id}`);
    
    if (!profile || profile.role !== 'vendor') {
      return c.json({ error: 'Only vendors can access analytics' }, 403);
    }
    
    // Get vendor services
    const services = await kv.getByPrefix('service:');
    const vendorServices = services.filter(s => s.value.vendorId === user.id);
    
    // Get bookings
    const bookings = await kv.getByPrefix(`booking:vendor:${user.id}:`);
    
    // Get reviews
    const allReviews = [];
    for (const service of vendorServices) {
      const serviceReviews = await kv.getByPrefix(`review:${service.value.id}:`);
      allReviews.push(...serviceReviews.map(r => r.value));
    }
    
    // Calculate analytics
    const totalBookings = bookings.length;
    const totalRevenue = bookings
      .filter(b => b.value.status === 'confirmed')
      .reduce((sum, b) => sum + (b.value.totalAmount || 0), 0);
    
    const avgRating = allReviews.length > 0 
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length 
      : 0;
    
    const monthlyBookings = bookings
      .filter(b => {
        const bookingDate = new Date(b.value.createdAt);
        const currentMonth = new Date();
        return bookingDate.getMonth() === currentMonth.getMonth() && 
               bookingDate.getFullYear() === currentMonth.getFullYear();
      }).length;
    
    return c.json({
      totalServices: vendorServices.length,
      totalBookings,
      monthlyBookings,
      totalRevenue,
      avgRating: Math.round(avgRating * 10) / 10,
      totalReviews: allReviews.length,
      recentBookings: bookings
        .map(b => b.value)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
      recentReviews: allReviews
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
    });
  } catch (error) {
    console.error('Get vendor analytics error:', error);
    return c.json({ error: 'Failed to get analytics' }, 500);
  }
});

// Budget tracking endpoints
app.get('/make-server-7e25cd44/budget/:eventId', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const eventId = c.req.param('eventId');
    
    const budgetItems = await kv.getByPrefix(`budget:${user.id}:${eventId}:`);
    return c.json(budgetItems.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get budget error:', error);
    return c.json({ error: 'Failed to get budget' }, 500);
  }
});

app.post('/make-server-7e25cd44/budget', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const budgetData = await c.req.json();
    
    const budgetId = crypto.randomUUID();
    const budgetItem = {
      id: budgetId,
      userId: user.id,
      ...budgetData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`budget:${user.id}:${budgetData.eventId}:${budgetId}`, budgetItem);
    return c.json(budgetItem);
  } catch (error) {
    console.error('Create budget item error:', error);
    return c.json({ error: 'Failed to create budget item' }, 500);
  }
});

// Guest list endpoints
app.get('/make-server-7e25cd44/guests/:eventId', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const eventId = c.req.param('eventId');
    
    const guests = await kv.getByPrefix(`guest:${user.id}:${eventId}:`);
    return c.json(guests.map(item => item.value).sort((a, b) => 
      (a.name || '').localeCompare(b.name || '')
    ));
  } catch (error) {
    console.error('Get guests error:', error);
    return c.json({ error: 'Failed to get guests' }, 500);
  }
});

app.post('/make-server-7e25cd44/guests', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const guestData = await c.req.json();
    
    const guestId = crypto.randomUUID();
    const guest = {
      id: guestId,
      userId: user.id,
      ...guestData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`guest:${user.id}:${guestData.eventId}:${guestId}`, guest);
    return c.json(guest);
  } catch (error) {
    console.error('Create guest error:', error);
    return c.json({ error: 'Failed to create guest' }, 500);
  }
});

// Blog endpoints
app.get('/make-server-7e25cd44/blog', async (c) => {
  try {
    const { category, limit = 20 } = c.req.query();
    
    const posts = await kv.getByPrefix('blog:');
    let filteredPosts = posts.map(item => item.value);
    
    if (category && category !== 'all') {
      filteredPosts = filteredPosts.filter(post => 
        post.category?.toLowerCase() === category.toLowerCase()
      );
    }
    
    filteredPosts = filteredPosts
      .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime())
      .slice(0, parseInt(limit));
    
    return c.json(filteredPosts);
  } catch (error) {
    console.error('Get blog posts error:', error);
    return c.json({ error: 'Failed to get blog posts' }, 500);
  }
});

app.get('/make-server-7e25cd44/blog/:id', async (c) => {
  try {
    const postId = c.req.param('id');
    const post = await kv.get(`blog:${postId}`);
    
    if (!post) {
      return c.json({ error: 'Blog post not found' }, 404);
    }
    
    return c.json(post);
  } catch (error) {
    console.error('Get blog post error:', error);
    return c.json({ error: 'Failed to get blog post' }, 500);
  }
});

// Payment tracking endpoints
app.get('/make-server-7e25cd44/payments', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const payments = await kv.getByPrefix(`payment:${user.id}:`);
    
    return c.json(payments.map(item => item.value).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Get payments error:', error);
    return c.json({ error: 'Failed to get payments' }, 500);
  }
});

app.post('/make-server-7e25cd44/payments', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const paymentData = await c.req.json();
    
    const paymentId = crypto.randomUUID();
    const payment = {
      id: paymentId,
      userId: user.id,
      ...paymentData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`payment:${user.id}:${paymentId}`, payment);
    return c.json(payment);
  } catch (error) {
    console.error('Create payment error:', error);
    return c.json({ error: 'Failed to create payment' }, 500);
  }
});

// Simple SMS notification endpoint
app.post('/make-server-7e25cd44/notifications/sms', async (c) => {
  try {
    const { to, body } = await c.req.json();
    
    if (!to || !body) {
      return c.json({ success: false, error: 'Missing required fields: to, body' }, 400);
    }

    // Mock SMS sending for now - replace with actual Twilio integration when needed
    console.log('SMS notification:', { to, body, timestamp: new Date().toISOString() });
    
    return c.json({
      success: true,
      messageId: `mock_${Date.now()}`,
      status: 'sent'
    });
  } catch (error) {
    console.error('SMS notification error:', error);
    return c.json({
      success: false,
      error: 'Failed to send SMS notification'
    }, 500);
  }
});

// Initialize mock data endpoint for development
app.post('/make-server-7e25cd44/init-mock-data', async (c) => {
  try {
    await initializeMockData();
    return c.json({ message: 'Mock data initialized' });
  } catch (error) {
    console.error('Error initializing mock data:', error);
    return c.json({ error: 'Failed to initialize mock data' }, 500);
  }
});

// Error handler
app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json({ error: 'Internal server error', details: err.message }, 500);
});

// 404 handler
app.notFound((c) => {
  return c.json({ error: 'Not found' }, 404);
});

// Initialize mock data on startup
initializeMockData();

Deno.serve(app.fetch);