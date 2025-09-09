import * as kv from '../kv_store.tsx';

export const serviceEndpoints = {
  // Get services with filtering and Pakistani sample data
  getServices: async (c: any) => {
    try {
      const { category, location, search, limit = 20 } = c.req.query();
      
      // Get services from database
      let services = await kv.getByPrefix('service:');
      let filteredServices = services.map(item => item.value);
      
      // If no services exist, initialize with Pakistani sample data
      if (filteredServices.length === 0) {
        const pakistaniServices = [
          {
            id: 'pak-service-1',
            vendorId: 'pak-vendor-1',
            vendorName: 'Zara Malik Photography Studio',
            vendorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format',
            title: 'Complete Wedding Photography Package',
            description: 'Professional Pakistani wedding photography covering Mehendi, Baraat, and Valima functions with 10+ hours coverage.',
            category: 'Photography',
            price: 275000,
            priceUnit: 'event',
            location: 'Defence, Karachi, Sindh',
            rating: 4.9,
            reviewCount: 142,
            images: ['https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=300&fit=crop&auto=format'],
            features: ['Mehendi & Baraat coverage', 'Traditional + candid shots', 'Digital gallery', '300+ edited photos', 'Same-day highlights'],
            availability: ['2024-08-15', '2024-09-20', '2024-10-12'],
            verified: true,
            responseTime: '< 1 hour',
            isOnline: true,
            promoted: true,
            tags: ['wedding', 'traditional', 'mehendi', 'baraat'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'pak-service-2',
            vendorId: 'pak-vendor-2',
            vendorName: 'Royal Garden Marquee & Events',
            vendorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&auto=format',
            title: 'Premium Garden Wedding Venue',
            description: 'Elegant outdoor garden venue in DHA Lahore, perfect for traditional Pakistani weddings with beautiful lawn and banquet facilities.',
            category: 'Venue',
            price: 485000,
            priceUnit: 'day',
            location: 'DHA Phase 5, Lahore, Punjab',
            rating: 4.8,
            reviewCount: 96,
            images: ['https://images.unsplash.com/photo-1519167758481-83f29c1fe8af?w=400&h=300&fit=crop&auto=format'],
            features: ['Large garden lawn', 'AC banquet hall', 'Bridal room', 'Catering kitchen', 'Valet parking', 'Generator backup'],
            availability: ['2024-08-25', '2024-09-30', '2024-10-15'],
            verified: true,
            responseTime: '< 2 hours',
            isOnline: false,
            promoted: false,
            discount: 15,
            tags: ['outdoor', 'garden', 'banquet', 'dha'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'pak-service-3',
            vendorId: 'pak-vendor-3',
            vendorName: 'Taste of Pakistan Catering',
            vendorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&auto=format',
            title: 'Premium Desi Wedding Catering',
            description: 'Authentic Pakistani cuisine featuring traditional wedding menu with biryani, karahi, and continental dishes. Serving Islamabad & Rawalpindi.',
            category: 'Catering',
            price: 2800,
            priceUnit: 'person',
            location: 'F-7 Markaz, Islamabad, Capital',
            rating: 4.7,
            reviewCount: 168,
            images: ['https://images.unsplash.com/photo-1555244162-803834f70033?w=400&h=300&fit=crop&auto=format'],
            features: ['Chicken Biryani & Pulao', 'Mutton Karahi & BBQ', 'Vegetarian options', 'Live cooking stations', 'Crockery & cutlery', 'Professional waiters'],
            availability: ['2024-08-01', '2024-09-15', '2024-10-20'],
            verified: true,
            responseTime: '< 30 minutes',
            isOnline: true,
            promoted: false,
            tags: ['biryani', 'karahi', 'desi', 'halal'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'pak-service-4',
            vendorId: 'pak-vendor-4',
            vendorName: 'Desi Beats Music & Entertainment',
            vendorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&auto=format',
            title: 'Traditional & Modern Wedding DJ',
            description: 'Complete entertainment package with Punjabi, Urdu classics, and modern hits. Professional DJ with dhol players and LED lighting.',
            category: 'Music & DJ',
            price: 135000,
            priceUnit: 'event',
            location: 'Saddar, Rawalpindi, Punjab',
            rating: 4.6,
            reviewCount: 84,
            images: ['https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop&auto=format'],
            features: ['Punjabi & Urdu music library', 'Live dhol performance', 'LED stage lighting', 'Professional MC', 'Wireless microphones', 'Backup equipment'],
            availability: ['2024-08-05', '2024-09-12', '2024-10-18'],
            verified: false,
            responseTime: '< 4 hours',
            isOnline: true,
            promoted: false,
            tags: ['punjabi', 'dhol', 'dj', 'entertainment'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'pak-service-5',
            vendorId: 'pak-vendor-5',
            vendorName: 'Gulshan Flowers & Traditional Decor',
            vendorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&auto=format',
            title: 'Pakistani Wedding Flowers & Decoration',
            description: 'Traditional Pakistani wedding decoration with fresh genda, rose, and jasmine flowers. Specializing in mehendi and baraat setups.',
            category: 'Flowers & Decor',
            price: 95000,
            priceUnit: 'event',
            location: 'D-Ground, Faisalabad, Punjab',
            rating: 4.8,
            reviewCount: 127,
            images: ['https://images.unsplash.com/photo-1462804993656-fac4ff489837?w=400&h=300&fit=crop&auto=format'],
            features: ['Genda & rose garlands', 'Mehendi stage decoration', 'Bridal car decoration', 'Fresh flower arrangements', 'Traditional Pakistani themes', 'Setup & cleanup'],
            availability: ['2024-08-20', '2024-09-25', '2024-10-30'],
            verified: true,
            responseTime: '< 1 hour',
            isOnline: false,
            promoted: true,
            discount: 20,
            tags: ['genda', 'mehendi', 'traditional', 'decor'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          {
            id: 'pak-service-6',
            vendorId: 'pak-vendor-6',
            vendorName: 'Sana\'s Mehendi Art Studio',
            vendorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&auto=format',
            title: 'Professional Bridal Mehendi Service',
            description: 'Intricate bridal and family mehendi designs with natural henna. Serving Lahore and surrounding areas with traditional and modern patterns.',
            category: 'Mehndi Artist',
            price: 15000,
            priceUnit: 'design',
            location: 'Gulberg, Lahore, Punjab',
            rating: 4.9,
            reviewCount: 203,
            images: ['https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=300&fit=crop&auto=format'],
            features: ['Bridal full hand designs', 'Arabic & Pakistani patterns', 'Natural henna paste', 'Family mehendi packages', 'Home service available', 'Intricate designs'],
            availability: ['2024-08-10', '2024-09-05', '2024-10-08'],
            verified: true,
            responseTime: '< 15 minutes',
            isOnline: true,
            promoted: false,
            tags: ['mehendi', 'henna', 'bridal', 'arabic'],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ];
        
        // Store Pakistani services in database
        for (const service of pakistaniServices) {
          await kv.set(`service:${service.id}`, service);
        }
        
        filteredServices = pakistaniServices;
      }
      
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
          service.vendorName.toLowerCase().includes(searchLower) ||
          (service.tags && service.tags.some(tag => tag.toLowerCase().includes(searchLower)))
        );
      }
      
      // Sort by promoted first, then rating
      filteredServices = filteredServices
        .sort((a, b) => {
          if (a.promoted && !b.promoted) return -1;
          if (!a.promoted && b.promoted) return 1;
          return (b.rating || 0) - (a.rating || 0);
        })
        .slice(0, parseInt(limit));
      
      return c.json(filteredServices);
    } catch (error) {
      console.error('Get services error:', error);
      return c.json({ error: 'Failed to get services' }, 500);
    }
  },

  // Create service (vendors only)
  createService: async (c: any) => {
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
  }
};