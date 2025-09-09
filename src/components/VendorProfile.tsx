import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface VendorProfileProps {
  vendorId?: string;
  navigate: (page: string) => void;
}

interface Review {
  id: number;
  clientName: string;
  rating: number;
  comment: string;
  date: string;
  eventType: string;
  images?: string[];
}

interface Package {
  id: number;
  name: string;
  description: string;
  price: number;
  features: string[];
  duration: string;
  popular?: boolean;
}

interface PortfolioItem {
  id: number;
  title: string;
  category: string;
  media: Array<{
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
  }>;
  date: string;
}

export default function VendorProfile({ vendorId = '1', navigate }: VendorProfileProps) {
  const [selectedTab, setSelectedTab] = useState('portfolio');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageGallery, setShowImageGallery] = useState(false);
  const [portfolioFilter, setPortfolioFilter] = useState('All');

  // Mock vendor data - in real app this would come from API
  const vendor = {
    id: vendorId,
    name: 'Alex Photo Studio',
    category: 'Photography',
    location: 'San Francisco, CA',
    rating: 4.9,
    reviewCount: 127,
    responseTime: '2 hours',
    completedProjects: 250,
    yearsExperience: 8,
    verified: true,
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&auto=format',
    coverImage: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=200&fit=crop&auto=format',
    bio: 'Professional wedding and event photographer with 8+ years of experience capturing life\'s most precious moments. Specializing in natural light photography and candid storytelling.',
    services: ['Wedding Photography', 'Engagement Sessions', 'Corporate Events', 'Portrait Photography'],
    awards: ['Best Wedding Photographer 2023', 'Top Rated Professional'],
    insurance: true,
    backgroundCheck: true
  };

  const packages: Package[] = [
    {
      id: 1,
      name: 'Essential Package',
      description: 'Perfect for intimate ceremonies and smaller events',
      price: 1500,
      duration: '6 hours',
      features: [
        '6 hours of photography coverage',
        '300+ edited high-resolution photos',
        'Online gallery for sharing',
        'Personal consultation',
        '2 weeks delivery time'
      ]
    },
    {
      id: 2,
      name: 'Premium Package',
      description: 'Comprehensive coverage for your special day',
      price: 2500,
      duration: '8 hours',
      popular: true,
      features: [
        '8 hours of photography coverage',
        '500+ edited high-resolution photos',
        'Engagement session included',
        'Online gallery for sharing',
        'USB drive with all photos',
        'Personal consultation',
        '1 week delivery time'
      ]
    },
    {
      id: 3,
      name: 'Luxury Package',
      description: 'Premium experience with full-day coverage',
      price: 3500,
      duration: '10 hours',
      features: [
        '10 hours of photography coverage',
        '700+ edited high-resolution photos',
        'Second photographer included',
        'Engagement session included',
        'Online gallery for sharing',
        'USB drive + photo album',
        'Personal consultation',
        'Same day preview photos',
        '3 days delivery time'
      ]
    }
  ];

  const reviews: Review[] = [
    {
      id: 1,
      clientName: 'Sarah & Michael',
      rating: 5,
      comment: 'Alex was absolutely amazing! The photos turned out better than we could have imagined. He captured every special moment and made us feel so comfortable throughout the day.',
      date: '2024-06-15',
      eventType: 'Wedding',
      images: [
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=100&h=100&fit=crop&auto=format'
      ]
    },
    {
      id: 2,
      clientName: 'Emily & James',
      rating: 5,
      comment: 'Professional, creative, and so much fun to work with! The engagement photos were stunning and really captured our personalities.',
      date: '2024-05-20',
      eventType: 'Engagement',
      images: [
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=100&h=100&fit=crop&auto=format'
      ]
    },
    {
      id: 3,
      clientName: 'David Chen',
      rating: 4,
      comment: 'Great photographer with excellent attention to detail. Delivered exactly what was promised and on time.',
      date: '2024-04-18',
      eventType: 'Corporate Event'
    },
    {
      id: 4,
      clientName: 'Jessica Wilson',
      rating: 5,
      comment: 'Alex has such a great eye for capturing natural moments. Our family portraits are beautiful and we will treasure them forever.',
      date: '2024-03-25',
      eventType: 'Family Portrait'
    }
  ];

  const portfolio: PortfolioItem[] = [
    {
      id: 1,
      title: 'Romantic Garden Wedding',
      category: 'Wedding',
      media: [
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'video',
          url: 'https://sample-videos.com/zip/10/mp4/480/mp4-0-30.mp4',
          thumbnail: 'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=600&h=400&fit=crop&auto=format'
        }
      ],
      date: 'June 2024'
    },
    {
      id: 2,
      title: 'Corporate Annual Gala',
      category: 'Corporate',
      media: [
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'video',
          url: 'https://sample-videos.com/zip/10/mp4/480/mp4-0-30.mp4',
          thumbnail: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&h=400&fit=crop&auto=format'
        }
      ],
      date: 'April 2024'
    },
    {
      id: 3,
      title: 'Engagement Session',
      category: 'Engagement',
      media: [
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&h=400&fit=crop&auto=format'
        }
      ],
      date: 'May 2024'
    },
    {
      id: 4,
      title: 'Birthday Celebration',
      category: 'Birthday',
      media: [
        {
          type: 'video',
          url: 'https://sample-videos.com/zip/10/mp4/480/mp4-0-30.mp4',
          thumbnail: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop&auto=format'
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1549451371-64aa98a6f632?w=600&h=400&fit=crop&auto=format'
        }
      ],
      date: 'March 2024'
    }
  ];

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  const openMediaGallery = (portfolioIndex: number, mediaIndex: number) => {
    setSelectedImageIndex(mediaIndex);
    setShowImageGallery(true);
  };

  const MediaItem = ({ media, index, onOpen }: { 
    media: { type: 'image' | 'video'; url: string; thumbnail?: string }; 
    index: number; 
    onOpen: () => void;
  }) => {
    if (media.type === 'video') {
      return (
        <div 
          className="aspect-video rounded-xl overflow-hidden cursor-pointer relative group"
          onClick={onOpen}
        >
          <ImageWithFallback
            src={media.thumbnail || media.url}
            alt={`Video ${index + 1}`}
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors">
              <svg className="w-5 h-5 text-gray-800 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
              </svg>
            </div>
          </div>
          <div className="absolute top-2 left-2">
            <Badge className="bg-black/50 text-white text-xs">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z"/>
              </svg>
              Video
            </Badge>
          </div>
        </div>
      );
    }

    return (
      <div 
        className="aspect-video rounded-xl overflow-hidden cursor-pointer group"
        onClick={onOpen}
      >
        <ImageWithFallback
          src={media.url}
          alt={`Photo ${index + 1}`}
          className="w-full h-full object-cover transition-transform group-hover:scale-105"
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Media Gallery Modal */}
      {showImageGallery && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowImageGallery(false)}
              className="text-white bg-black/30 hover:bg-black/50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Close
            </Button>
            <div className="text-white text-sm bg-black/30 px-3 py-1 rounded-full">
              {selectedImageIndex + 1} / {portfolio.find(p => p.id === 1)?.media.length || 0}
            </div>
          </div>
          
          <div className="w-full h-full flex items-center justify-center p-4">
            {portfolio.map((item) => (
              item.media[selectedImageIndex] && (
                <div key={item.id} className="max-w-4xl max-h-[80vh] w-full">
                  {item.media[selectedImageIndex].type === 'video' ? (
                    <video 
                      controls 
                      autoPlay 
                      className="w-full h-auto rounded-lg"
                      src={item.media[selectedImageIndex].url}
                    />
                  ) : (
                    <ImageWithFallback
                      src={item.media[selectedImageIndex].url}
                      alt={`${item.title} ${selectedImageIndex + 1}`}
                      className="w-full h-auto rounded-lg object-contain"
                    />
                  )}
                </div>
              )
            ))}
          </div>
          
          {/* Navigation arrows */}
          <button 
            onClick={() => setSelectedImageIndex(Math.max(0, selectedImageIndex - 1))}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black/30 hover:bg-black/50 rounded-full flex items-center justify-center text-white transition-colors"
            disabled={selectedImageIndex === 0}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button 
            onClick={() => setSelectedImageIndex(Math.min((portfolio.find(p => p.id === 1)?.media.length || 1) - 1, selectedImageIndex + 1))}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black/30 hover:bg-black/50 rounded-full flex items-center justify-center text-white transition-colors"
            disabled={selectedImageIndex >= (portfolio.find(p => p.id === 1)?.media.length || 1) - 1}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
      {/* Header */}
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 relative">
          <ImageWithFallback
            src={vendor.coverImage}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate('services')}
          className="absolute top-4 left-4 text-white bg-black/20 hover:bg-black/40"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Button>

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end space-x-4">
            <Avatar className="w-20 h-20 border-4 border-white">
              <AvatarImage src={vendor.profileImage} alt={vendor.name} />
              <AvatarFallback>{vendor.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-white">
              <div className="flex items-center space-x-2 mb-1">
                <h1 className="text-2xl">{vendor.name}</h1>
                {vendor.verified && (
                  <Badge className="bg-green-100 text-green-800">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-white/90">{vendor.category} • {vendor.location}</p>
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center space-x-1">
                  {renderStars(Math.floor(vendor.rating))}
                  <span className="ml-1">{vendor.rating} ({vendor.reviewCount} reviews)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-white border-b p-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl">{vendor.completedProjects}</p>
            <p className="text-xs text-muted-foreground">Projects</p>
          </div>
          <div>
            <p className="text-2xl">{vendor.yearsExperience}+</p>
            <p className="text-xs text-muted-foreground">Years Exp.</p>
          </div>
          <div>
            <p className="text-2xl">{vendor.responseTime}</p>
            <p className="text-xs text-muted-foreground">Response</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white border-b p-6">
        <div className="flex space-x-3">
          <Button className="flex-1" onClick={() => navigate('chat')}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.952 8.952 0 01-4.906-1.526L3 21l1.526-5.094A8.952 8.952 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
            Message
          </Button>
          <Button variant="outline" className="flex-1">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Save
          </Button>
          <Button variant="outline">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="p-6">
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="w-full">
            <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
            <TabsTrigger value="packages" className="flex-1">Packages</TabsTrigger>
            <TabsTrigger value="portfolio" className="flex-1">Portfolio</TabsTrigger>
            <TabsTrigger value="reviews" className="flex-1">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 space-y-6">
            {/* About */}
            <Card className="p-6">
              <h3 className="mb-3">About</h3>
              <p className="text-muted-foreground leading-relaxed">{vendor.bio}</p>
              
              <div className="mt-4">
                <h4 className="mb-2">Services</h4>
                <div className="flex flex-wrap gap-2">
                  {vendor.services.map((service, index) => (
                    <Badge key={index} variant="outline">{service}</Badge>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <h4 className="mb-2">Credentials</h4>
                <div className="space-y-2 text-sm">
                  {vendor.insurance && (
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Liability Insurance</span>
                    </div>
                  )}
                  {vendor.backgroundCheck && (
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Background Check Verified</span>
                    </div>
                  )}
                </div>
              </div>

              {vendor.awards.length > 0 && (
                <div className="mt-4">
                  <h4 className="mb-2">Awards & Recognition</h4>
                  <div className="space-y-1">
                    {vendor.awards.map((award, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm">{award}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="packages" className="mt-6 space-y-4">
            {packages.map((pkg) => (
              <Card key={pkg.id} className={`p-6 ${pkg.popular ? 'ring-2 ring-blue-500' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h3>{pkg.name}</h3>
                      {pkg.popular && (
                        <Badge className="bg-blue-100 text-blue-800">Most Popular</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm">{pkg.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl">${pkg.price.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">{pkg.duration}</p>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  {pkg.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <svg className="w-4 h-4 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button className="w-full" onClick={() => navigate('booking')}>
                  Request Quote
                </Button>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="portfolio" className="mt-6 space-y-6">
            {/* Portfolio Filter */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {['All', 'Wedding', 'Corporate', 'Engagement', 'Birthday'].map((category) => (
                <Button
                  key={category}
                  variant={portfolioFilter === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPortfolioFilter(category)}
                  className="whitespace-nowrap flex-shrink-0"
                >
                  {category}
                  {category !== 'All' && (
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {portfolio.filter(item => category === 'All' || item.category === category).length}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
            {portfolio
              .filter(item => portfolioFilter === 'All' || item.category === portfolioFilter)
              .map((item) => (
              <Card key={item.id} className="overflow-hidden">
                {/* Media Grid - Primary Focus */}
                <div className="p-4">
                  {item.media.length === 1 ? (
                    // Single media item - full width
                    <div className="mb-4">
                      <MediaItem 
                        media={item.media[0]} 
                        index={0} 
                        onOpen={() => openMediaGallery(item.id, 0)}
                      />
                    </div>
                  ) : item.media.length === 2 ? (
                    // Two items - side by side
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {item.media.map((media, mediaIndex) => (
                        <MediaItem 
                          key={mediaIndex}
                          media={media} 
                          index={mediaIndex} 
                          onOpen={() => openMediaGallery(item.id, mediaIndex)}
                        />
                      ))}
                    </div>
                  ) : item.media.length === 3 ? (
                    // Three items - one large, two small
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="row-span-2">
                        <MediaItem 
                          media={item.media[0]} 
                          index={0} 
                          onOpen={() => openMediaGallery(item.id, 0)}
                        />
                      </div>
                      <div className="space-y-3">
                        {item.media.slice(1).map((media, mediaIndex) => (
                          <div key={mediaIndex + 1} className="h-[calc(50%-6px)]">
                            <MediaItem 
                              media={media} 
                              index={mediaIndex + 1} 
                              onOpen={() => openMediaGallery(item.id, mediaIndex + 1)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    // Four or more items - masonry style
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {item.media.slice(0, 4).map((media, mediaIndex) => (
                        <MediaItem 
                          key={mediaIndex}
                          media={media} 
                          index={mediaIndex} 
                          onOpen={() => openMediaGallery(item.id, mediaIndex)}
                        />
                      ))}
                      {item.media.length > 4 && (
                        <div 
                          className="aspect-video rounded-xl overflow-hidden cursor-pointer relative bg-gray-100 flex items-center justify-center"
                          onClick={() => openMediaGallery(item.id, 4)}
                        >
                          <div className="text-center">
                            <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center mx-auto mb-1">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                              </svg>
                            </div>
                            <span className="text-sm text-gray-600">+{item.media.length - 4} more</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Minimal Text Info - Secondary */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-medium mb-1">{item.title}</h4>
                      <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                        <Badge variant="outline" className="text-xs">
                          {item.category}
                        </Badge>
                        <span>{item.date}</span>
                        <span className="flex items-center space-x-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{item.media.filter(m => m.type === 'image').length}</span>
                          {item.media.some(m => m.type === 'video') && (
                            <>
                              <svg className="w-3 h-3 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                              <span>{item.media.filter(m => m.type === 'video').length}</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2M4 6v12a2 2 0 002 2h12a2 2 0 002-2V6M4 6h16M10 10v4m4-4v4" />
                      </svg>
                      View All
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="reviews" className="mt-6 space-y-4">
            <div className="mb-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-3xl">{vendor.rating}</span>
                      <div className="flex items-center">
                        {renderStars(Math.floor(vendor.rating))}
                      </div>
                    </div>
                    <p className="text-muted-foreground">Based on {vendor.reviewCount} reviews</p>
                  </div>
                  <Button onClick={() => navigate('write-review')}>
                    Write Review
                  </Button>
                </div>
              </Card>
            </div>

            {reviews.map((review) => (
              <Card key={review.id} className="p-6">
                <div className="flex items-start space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>
                      {review.clientName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="text-sm">{review.clientName}</h4>
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center">
                            {renderStars(review.rating)}
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {review.eventType}
                          </Badge>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">{review.date}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{review.comment}</p>
                    
                    {review.images && review.images.length > 0 && (
                      <div className="flex space-x-2 mt-3">
                        {review.images.map((image, index) => (
                          <div key={index} className="w-16 h-16 rounded-lg overflow-hidden">
                            <ImageWithFallback
                              src={image}
                              alt={`Review image ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}