import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useApp } from '../utils/app-context';
import LoadingStates from './LoadingStates';
import ErrorStates from './ErrorStates';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ServiceListingsProps {
  userRole: 'vendor' | 'client' | 'admin' | null;
  navigate: (page: string) => void;
}

interface Service {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorAvatar?: string;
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
  verified: boolean;
  responseTime: string;
  isOnline: boolean;
  promoted?: boolean;
  discount?: number;
  tags: string[];
}

export default function ServiceListings({ userRole, navigate }: ServiceListingsProps) {
  // State management
  const { services, loadServices, loading, error, clearError } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Constants
  const categories = [
    'all', 'Photography', 'Venue', 'Catering', 'Music & DJ',
    'Flowers & Decor', 'Wedding Planning', 'Videography', 'Transportation', 'Beauty & Hair'
  ];

  const sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'recent', label: 'Recently Added' }
  ];

  // Real API data will be loaded through useApp hook - fallback data only for offline mode
  const fallbackServices: Service[] = useMemo(() => [], []);

  // Service validation and sanitization
  const validateService = useCallback((service: any): service is Service => {
    if (!service || typeof service !== 'object') return false;
    const requiredFields = ['id', 'vendorId', 'vendorName', 'title', 'description', 'category', 'price', 'location', 'rating', 'reviewCount'];
    return requiredFields.every(field => 
      service.hasOwnProperty(field) && service[field] !== null && service[field] !== undefined &&
      (typeof service[field] === 'string' ? service[field].trim() !== '' : true)
    );
  }, []);

  const sanitizeServices = useCallback((serviceList: any[]): Service[] => {
    if (!Array.isArray(serviceList)) return [];
    return serviceList.filter(service => service !== null && service !== undefined)
      .filter(validateService).map(service => ({
        ...service,
        promoted: Boolean(service.promoted), verified: Boolean(service.verified), isOnline: Boolean(service.isOnline),
        discount: typeof service.discount === 'number' && service.discount > 0 ? service.discount : undefined,
        images: Array.isArray(service.images) ? service.images.filter(img => img && typeof img === 'string') : [],
        features: Array.isArray(service.features) ? service.features.filter(f => f && typeof f === 'string') : [],
        tags: Array.isArray(service.tags) ? service.tags.filter(t => t && typeof t === 'string') : [],
        availability: Array.isArray(service.availability) ? service.availability : [],
        responseTime: service.responseTime || '< 24 hours'
      }));
  }, [validateService]);

  // Filtering and sorting logic
  const applyFilters = useCallback((serviceList: Service[]): Service[] => {
    if (!Array.isArray(serviceList)) return [];
    let filtered = [...serviceList];

    // Apply search filter
    if (searchTerm?.trim()) {
      const search = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(service => {
        const searchableText = [service.title, service.description, service.vendorName, service.category, service.location, ...service.tags].join(' ').toLowerCase();
        return searchableText.includes(search);
      });
    }

    // Apply category filter
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(service => service.category === selectedCategory);
    }

    // Apply sorting
    try {
      filtered.sort((a, b) => {
        switch (sortBy) {
          case 'rating': return (b.rating || 0) - (a.rating || 0);
          case 'price-low': return (a.price || 0) - (b.price || 0);
          case 'price-high': return (b.price || 0) - (a.price || 0);
          case 'recent': return 0;
          case 'featured':
          default:
            if (Boolean(a.promoted) !== Boolean(b.promoted)) {
              return Boolean(b.promoted) ? 1 : -1;
            }
            return (b.rating || 0) - (a.rating || 0);
        }
      });
    } catch (sortError) {
      console.warn('Error sorting services:', sortError);
    }
    return filtered;
  }, [searchTerm, selectedCategory, sortBy]);

  // Event handlers
  const handleContactVendor = useCallback((service: Service) => {
    if (!service?.id) return;
    if (!userRole) {
      navigate('login');
      return;
    }
    navigate('chat');
  }, [userRole, navigate]);

  const handleViewDetails = useCallback((service: Service) => {
    if (!service?.id) return;
    navigate('service-detail');
  }, [navigate]);

  const handleRetryLoad = useCallback(() => {
    clearError();
    loadServices().catch(error => console.warn('Retry failed:', error));
  }, [clearError, loadServices]);

  // Load real data from API
  useEffect(() => {
    if (!isInitialized) {
      setIsInitialized(true);
      loadServices().catch(error => {
        console.warn('Failed to load services from API:', error);
        // Use fallback only if API completely fails
        setFilteredServices(sanitizeServices(fallbackServices));
      });
    }
  }, [isInitialized, loadServices, sanitizeServices, fallbackServices]);

  // Apply filters to real API data
  useEffect(() => {
    const apiServices = sanitizeServices(services);
    const filtered = applyFilters(apiServices);
    setFilteredServices(filtered);
  }, [services, sanitizeServices, applyFilters]);

  // Render stars component
  const renderStars = useCallback((rating: number) => {
    return [...Array(5)].map((_, i) => (
      <svg key={i} className={`w-3 h-3 ${i < Math.floor(rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  }, []);

  // Enhanced vendor card component with beautiful design
  const VendorCard = useCallback(({ service }: { service: Service }) => {
    if (!service?.id) return null;

    return (
      <Card className="overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 shadow-lg bg-white">
        {/* Featured Badge */}
        {service.promoted && (
          <div className="clkdit-gradient text-white text-center py-2 px-4 relative">
            <div className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-sm font-semibold">Featured Vendor</span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20"></div>
          </div>
        )}

        {/* Discount Banner */}
        {service.discount && (
          <div className="absolute top-2 right-2 z-10">
            <div className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
              {service.discount}% OFF
            </div>
          </div>
        )}
        
        <div className={`${viewMode === 'grid' ? 'flex flex-col' : 'flex gap-4'} relative`}>
          {/* Service Image with enhanced styling */}
          <div className={`relative ${viewMode === 'grid' ? 'w-full h-48' : 'w-20 h-20 min-w-[5rem]'} bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden ${viewMode === 'grid' ? 'rounded-none' : 'rounded-xl ml-4 mt-4'} flex-shrink-0`}>
            {service.images?.length > 0 ? (
              <ImageWithFallback 
                src={service.images[0]} 
                alt={service.title} 
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" 
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            
            {/* Category Badge on Image */}
            <div className="absolute bottom-2 left-2">
              <Badge className="bg-black/70 text-white text-xs border-0 backdrop-blur-sm">
                {service.category}
              </Badge>
            </div>
          </div>

          {/* Service Content with enhanced layout */}
          <div className="flex-1 min-w-0 p-4 space-y-3">
            {/* Header Section */}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-base line-clamp-1 text-gray-900">{service.title}</h3>
                    {service.verified && (
                      <div className="flex-shrink-0">
                        <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                  
                  {/* Vendor Info with enhanced design */}
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6 border-2 border-white shadow-sm">
                      <AvatarImage src={service.vendorAvatar} />
                      <AvatarFallback className="text-xs bg-clkdit-purple text-white">
                        {service.vendorName?.slice(0, 2).toUpperCase() || 'V'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-gray-600 truncate font-medium">
                        {service.vendorName}
                      </span>
                      {service.isOnline && (
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <span className="text-xs text-green-600">Online</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Price with enhanced styling */}
                <div className="text-right flex-shrink-0">
                  <div className="bg-gradient-to-r from-clkdit-purple to-clkdit-light-purple text-white px-3 py-1 rounded-full">
                    <p className="text-sm font-bold">
                      PKR {service.price?.toLocaleString()}
                    </p>
                    {service.priceUnit && (
                      <p className="text-xs opacity-90">
                        per {service.priceUnit}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {service.description}
            </p>

            {/* Rating Section with enhanced design */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full">
                <div className="flex items-center">
                  {renderStars(service.rating)}
                </div>
                <span className="text-sm font-semibold text-gray-900 ml-1">
                  {service.rating}
                </span>
                <span className="text-xs text-gray-500">
                  ({service.reviewCount} reviews)
                </span>
              </div>
            </div>

            {/* Features with better organization */}
            {service.features?.length > 0 && (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1">
                  {service.features.slice(0, 3).map((feature, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary" 
                      className="text-xs bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                    >
                      ✓ {feature}
                    </Badge>
                  ))}
                  {service.features.length > 3 && (
                    <Badge 
                      variant="secondary" 
                      className="text-xs bg-gray-100 text-gray-600 hover:bg-gray-200"
                    >
                      +{service.features.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Location and Response Time with icons */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="truncate max-w-32">{service.location}</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="flex-shrink-0">{service.responseTime}</span>
              </div>
            </div>

            {/* Action Buttons with enhanced styling */}
            <div className="flex gap-3 pt-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1 h-9 border-gray-300 hover:border-clkdit-purple hover:text-clkdit-purple transition-colors" 
                onClick={() => handleViewDetails(service)}
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                View Details
              </Button>
              <Button 
                size="sm" 
                className="flex-1 clkdit-button-gradient h-9 font-semibold shadow-lg" 
                onClick={() => handleContactVendor(service)}
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                {!userRole ? 'Sign In' : 'Contact'}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }, [viewMode, renderStars, handleViewDetails, handleContactVendor, userRole]);

  // Loading state
  if (loading && !isInitialized && filteredServices.length === 0) {
    return <LoadingStates type="page" />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold">Browse Services</h1>
            <p className="text-sm text-muted-foreground">
              Find perfect vendors for your event{!services.length && ' (Demo Mode)'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('advanced-search')}>
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Advanced
            </Button>
            
            {/* View Mode Toggle */}
            <div className="flex border rounded-md">
              <Button variant={viewMode === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('list')} className={`rounded-r-none ${viewMode === 'list' ? 'clkdit-button-gradient' : ''}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </Button>
              <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('grid')} className={`rounded-l-none ${viewMode === 'grid' ? 'clkdit-button-gradient' : ''}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </Button>
            </div>
          </div>
        </div>

        {/* Demo Mode Notice */}
        {error && !services.length && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between">
              <p className="text-blue-800 text-sm">
                <span className="font-medium">Demo Mode:</span> Using sample data
              </p>
              <Button variant="outline" size="sm" onClick={handleRetryLoad} disabled={loading}>
                {loading ? 'Connecting...' : 'Retry'}
              </Button>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <Input placeholder="Search services, vendors, or categories..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40 flex-shrink-0">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40 flex-shrink-0">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''} found
            {selectedCategory !== 'all' && ` in ${selectedCategory}`}
            {loading && services.length > 0 && ' (updating...)'}
          </p>
        </div>

        {/* Service Cards */}
        {filteredServices.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-3'}>
            {filteredServices.map((service) => (
              <VendorCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">No services found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your search criteria or browse all categories</p>
            <div className="space-y-2">
              <Button variant="outline" onClick={() => { setSearchTerm(''); setSelectedCategory('all'); setSortBy('featured'); }}>
                Clear Filters
              </Button>
              <br />
              <Button className="clkdit-button-gradient" onClick={() => navigate('advanced-search')}>
                Try Advanced Search
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}