import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Checkbox } from './ui/checkbox';
import { useApp } from '../utils/app-context';
import LoadingStates from './LoadingStates';

interface AdvancedSearchProps {
  navigate: (page: string) => void;
}

interface SearchFilters {
  query: string;
  category: string;
  location: string;
  priceMin: number;
  priceMax: number;
  rating: number;
  availability: string[];
  features: string[];
  sortBy: 'relevance' | 'price-low' | 'price-high' | 'rating' | 'distance';
}

interface SearchResult {
  id: string;
  vendorId: string;
  vendorName: string;
  title: string;
  description: string;
  category: string;
  price: number;
  priceUnit?: string;
  location: string;
  distance?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  features: string[];
  availability?: string[];
  verified: boolean;
  responseTime: string;
  isOnline: boolean;
}

export default function AdvancedSearch({ navigate }: AdvancedSearchProps) {
  const { services, loadServices, loading } = useApp();
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    location: '',
    priceMin: 0,
    priceMax: 1000000,
    rating: 0,
    availability: [],
    features: [],
    sortBy: 'relevance'
  });
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Enhanced mock data with AI-generated images
  const mockResults: SearchResult[] = [
    {
      id: 'service-1',
      vendorId: 'vendor-1',
      vendorName: 'Ayesha Khan Photography',
      title: 'Wedding Photography Package',
      description: 'Professional wedding photography with 8 hours coverage, engagement session, and digital gallery.',
      category: 'Photography',
      price: 250000,
      location: 'Karachi, Sindh',
      distance: 2.3,
      rating: 4.9,
      reviewCount: 127,
      images: [
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['8 hours coverage', 'Engagement session', 'Digital gallery', '200+ edited photos'],
      availability: ['2024-06-15', '2024-07-20', '2024-08-10'],
      verified: true,
      responseTime: '< 1 hour',
      isOnline: true
    },
    {
      id: 'service-2',
      vendorId: 'vendor-2',
      vendorName: 'Rose Garden Marquee',
      title: 'Garden Wedding Venue',
      description: 'Stunning outdoor garden venue perfect for romantic weddings with mountain views.',
      category: 'Venue',
      price: 450000,
      location: 'Lahore, Punjab',
      distance: 45.2,
      rating: 4.8,
      reviewCount: 89,
      images: [
        'https://images.unsplash.com/photo-1519167758481-83f29c1fe8af?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Outdoor ceremony space', 'Reception hall', 'Bridal suite', 'Mountain views', 'Parking'],
      availability: ['2024-05-25', '2024-06-30', '2024-09-15'],
      verified: true,
      responseTime: '< 2 hours',
      isOnline: false
    },
    {
      id: 'service-3',
      vendorId: 'vendor-3',
      vendorName: 'Royal Catering Services',
      title: 'Wedding Catering Service',
      description: 'Traditional and modern catering with desi and continental menus for your special day.',
      category: 'Catering',
      price: 2500,
      priceUnit: 'per person',
      location: 'Islamabad, Federal Capital',
      distance: 15.7,
      rating: 4.7,
      reviewCount: 156,
      images: [
        'https://images.unsplash.com/photo-1555244162-803834f70033?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1551218808-94e220e084d2?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Seasonal menus', 'Professional staff', 'Setup & cleanup', 'Dietary accommodations'],
      availability: ['2024-06-01', '2024-07-15', '2024-08-20'],
      verified: true,
      responseTime: '< 30 minutes',
      isOnline: true
    },
    {
      id: 'service-4',
      vendorId: 'vendor-4',
      vendorName: 'Beats & Rhythms Entertainment',
      title: 'Wedding DJ & Entertainment',
      description: 'Professional DJ services with lighting, sound system, and MC services for your special day.',
      category: 'Music & DJ',
      price: 120000,
      location: 'Rawalpindi, Punjab',
      distance: 25.1,
      rating: 4.6,
      reviewCount: 78,
      images: [
        'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1571266028243-bc9dd13fb7eb?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Professional sound system', 'LED lighting', 'MC services', 'Music library', 'Backup equipment'],
      availability: ['2024-06-05', '2024-07-12', '2024-08-18'],
      verified: false,
      responseTime: '< 4 hours',
      isOnline: true
    },
    {
      id: 'service-5',
      vendorId: 'vendor-5',
      vendorName: 'Gulshan Florists & Decor',
      title: 'Wedding Flowers & Decor',
      description: 'Custom floral arrangements and wedding decor to make your day beautiful and memorable.',
      category: 'Flowers & Decor',
      price: 80000,
      location: 'Faisalabad, Punjab',
      distance: 85.4,
      rating: 4.8,
      reviewCount: 112,
      images: [
        'https://images.unsplash.com/photo-1462804993656-fac4ff489837?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1520637836862-4d197d17c2a4?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Bridal bouquet', 'Ceremony arrangements', 'Reception centerpieces', 'Boutonnières', 'Fresh flowers'],
      availability: ['2024-05-20', '2024-06-25', '2024-07-30'],
      verified: true,
      responseTime: '< 1 hour',
      isOnline: false
    },
    {
      id: 'service-6',
      vendorId: 'vendor-6',
      vendorName: 'Elite Event Planners',
      title: 'Full-Service Wedding Planning',
      description: 'Complete wedding planning services from concept to execution. Making your dream wedding a reality.',
      category: 'Wedding Planning',
      price: 350000,
      location: 'Peshawar, Khyber Pakhtunkhwa',
      distance: 12.8,
      rating: 4.9,
      reviewCount: 203,
      images: [
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=400&h=300&fit=crop&auto=format'
      ],
      features: ['Full planning service', 'Vendor coordination', 'Day-of coordination', 'Timeline management'],
      availability: ['2024-05-15', '2024-06-20', '2024-07-25'],
      verified: true,
      responseTime: '< 15 minutes',
      isOnline: true
    }
  ];

  const categories = [
    'all',
    'Photography',
    'Venue',
    'Catering',
    'Music & DJ',
    'Flowers & Decor',
    'Wedding Planning',
    'Videography',
    'Transportation',
    'Beauty & Hair',
    'Cake & Desserts'
  ];

  const commonFeatures = [
    'Professional equipment',
    'Backup available',
    'Setup included',
    'Cleanup included',
    'Insurance coverage',
    'Contract protection',
    'Customizable packages',
    'Same-day service',
    'Weekend availability',
    'Travel included'
  ];

  useEffect(() => {
    performSearch();
  }, [filters]);

  const performSearch = async () => {
    setIsSearching(true);
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      let filteredResults = [...mockResults];

      // Apply filters
      if (filters.query) {
        const query = filters.query.toLowerCase();
        filteredResults = filteredResults.filter(result =>
          result.title.toLowerCase().includes(query) ||
          result.description.toLowerCase().includes(query) ||
          result.vendorName.toLowerCase().includes(query) ||
          result.category.toLowerCase().includes(query)
        );
      }

      if (filters.category !== 'all') {
        filteredResults = filteredResults.filter(result =>
          result.category === filters.category
        );
      }

      if (filters.location) {
        const location = filters.location.toLowerCase();
        filteredResults = filteredResults.filter(result =>
          result.location.toLowerCase().includes(location)
        );
      }

      filteredResults = filteredResults.filter(result => {
        const price = result.priceUnit === 'per person' ? result.price * 100 : result.price;
        return price >= filters.priceMin && price <= filters.priceMax;
      });

      if (filters.rating > 0) {
        filteredResults = filteredResults.filter(result =>
          result.rating >= filters.rating
        );
      }

      if (filters.features.length > 0) {
        filteredResults = filteredResults.filter(result =>
          filters.features.some(feature =>
            result.features.some(resultFeature =>
              resultFeature.toLowerCase().includes(feature.toLowerCase())
            )
          )
        );
      }

      // Apply sorting
      switch (filters.sortBy) {
        case 'price-low':
          filteredResults.sort((a, b) => {
            const priceA = a.priceUnit === 'per person' ? a.price * 100 : a.price;
            const priceB = b.priceUnit === 'per person' ? b.price * 100 : b.price;
            return priceA - priceB;
          });
          break;
        case 'price-high':
          filteredResults.sort((a, b) => {
            const priceA = a.priceUnit === 'per person' ? a.price * 100 : a.price;
            const priceB = b.priceUnit === 'per person' ? b.price * 100 : b.price;
            return priceB - priceA;
          });
          break;
        case 'rating':
          filteredResults.sort((a, b) => b.rating - a.rating);
          break;
        case 'distance':
          filteredResults.sort((a, b) => (a.distance || 0) - (b.distance || 0));
          break;
        default:
          // relevance - keep original order
          break;
      }

      setResults(filteredResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFeatureToggle = (feature: string) => {
    setFilters(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      category: 'all',
      location: '',
      priceMin: 0,
      priceMax: 10000,
      rating: 0,
      availability: [],
      features: [],
      sortBy: 'relevance'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('services')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Services
            </Button>
            <h1>Advanced Search</h1>
            <p className="text-muted-foreground">Find the perfect vendors for your event</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
            </svg>
            Filters {filters.features.length > 0 && `(${filters.features.length})`}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input
            placeholder="Search for vendors, services, or locations..."
            className="pl-10 pr-4"
            value={filters.query}
            onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
          />
        </div>

        {/* Quick Filters */}
        <div className="flex space-x-2 overflow-x-auto pb-2">
          <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
            <SelectTrigger className="w-40">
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

          <Input
            placeholder="Location"
            className="w-40"
            value={filters.location}
            onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
          />

          <Select value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value as any }))}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="distance">Distance</SelectItem>
            </SelectContent>
          </Select>

          {(filters.features.length > 0 || filters.rating > 0) && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b p-6">
          <div className="space-y-6">
            {/* Price Range */}
            <div>
              <label className="block mb-2">Price Range: {formatCurrency(filters.priceMin)} - {formatCurrency(filters.priceMax)}</label>
              <div className="px-2">
                <Slider
                  value={[filters.priceMin, filters.priceMax]}
                  onValueChange={([min, max]) => setFilters(prev => ({ ...prev, priceMin: min, priceMax: max }))}
                  max={1000000}
                  min={0}
                  step={10000}
                  className="w-full"
                />
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block mb-2">Minimum Rating</label>
              <div className="flex space-x-2">
                {[0, 3, 4, 4.5].map(rating => (
                  <Button
                    key={rating}
                    variant={filters.rating === rating ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilters(prev => ({ ...prev, rating }))}
                    className={filters.rating === rating ? 'clkdit-button-gradient' : ''}
                  >
                    {rating === 0 ? 'Any' : `${rating}+ ⭐`}
                  </Button>
                ))}
              </div>
            </div>

            {/* Features */}
            <div>
              <label className="block mb-2">Features</label>
              <div className="grid grid-cols-2 gap-2">
                {commonFeatures.map(feature => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Checkbox
                      id={feature}
                      checked={filters.features.includes(feature)}
                      onCheckedChange={() => handleFeatureToggle(feature)}
                    />
                    <label htmlFor={feature} className="text-sm cursor-pointer">
                      {feature}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2>Search Results</h2>
            <p className="text-muted-foreground">
              {isSearching ? 'Searching...' : `${results.length} vendors found`}
            </p>
          </div>
        </div>

        {isSearching ? (
          <LoadingStates type="grid" />
        ) : (
          <div className="space-y-4">
            {results.map((result) => (
              <Card key={result.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex space-x-4">
                  {/* Image */}
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden">
                      <img
                        src={result.images[0]}
                        alt={result.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="truncate">{result.title}</h3>
                          {result.verified && (
                            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          )}
                          {result.isOnline && (
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">{result.vendorName}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2">{result.description}</p>
                      </div>

                      <div className="text-right ml-4">
                        <div className="text-lg">
                          {formatCurrency(result.price)}
                          {result.priceUnit && (
                            <span className="text-sm text-muted-foreground ml-1">
                              {result.priceUnit}
                            </span>
                          )}
                        </div>
                        {result.distance && (
                          <p className="text-xs text-muted-foreground">{result.distance} mi away</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <svg
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(result.rating) ? 'text-yellow-400' : 'text-gray-300'
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {result.rating} ({result.reviewCount})
                          </span>
                        </div>

                        <Badge variant="outline">{result.category}</Badge>

                        <span className="text-xs text-muted-foreground">
                          Responds in {result.responseTime}
                        </span>
                      </div>

                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                          Save
                        </Button>
                        <Button size="sm" className="clkdit-button-gradient">
                          Contact
                        </Button>
                      </div>
                    </div>

                    {/* Features */}
                    {result.features.length > 0 && (
                      <div className="mt-3">
                        <div className="flex flex-wrap gap-1">
                          {result.features.slice(0, 3).map((feature, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                          {result.features.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{result.features.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}

            {results.length === 0 && !isSearching && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="mb-2">No results found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search criteria or filters
                </p>
                <Button onClick={clearFilters} className="clkdit-button-gradient">
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}