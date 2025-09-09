import React, { useState, useCallback } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ServiceDetailProps {
  navigate: (page: string) => void;
}

interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  duration?: string;
  includes: string[];
  popular?: boolean;
}

interface Service {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorAvatar: string;
  title: string;
  description: string;
  category: string;
  location: string;
  rating: number;
  reviewCount: number;
  images: string[];
  verified: boolean;
  responseTime: string;
  isOnline: boolean;
  promoted: boolean;
  packages: Package[];
  policies: {
    cancellation: string;
    refund: string;
    rescheduling: string;
  };
  availability: string[];
  tags: string[];
}

export default function ServiceDetail({ navigate }: ServiceDetailProps) {
  // Mock service data with packages
  const service: Service = {
    id: 'service-1',
    vendorId: 'vendor-1',
    vendorName: 'Sarah Johnson Photography',
    vendorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format',
    title: 'Wedding Photography Package',
    description: 'Professional wedding photography services specializing in candid moments and romantic portraits. With over 8 years of experience, I capture the essence of your special day with artistic flair and attention to detail. My approach is unobtrusive yet comprehensive, ensuring every precious moment is preserved forever.',
    category: 'Photography',
    location: 'San Francisco, CA',
    rating: 4.9,
    reviewCount: 127,
    images: [
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&h=600&fit=crop&auto=format',
      'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=600&fit=crop&auto=format',
      'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=800&h=600&fit=crop&auto=format',
      'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&h=600&fit=crop&auto=format'
    ],
    verified: true,
    responseTime: '< 1 hour',
    isOnline: true,
    promoted: true,
    packages: [
      {
        id: 'basic',
        name: 'Essential Package',
        description: 'Perfect for intimate ceremonies and smaller celebrations',
        price: 1500,
        duration: '4 hours',
        features: ['4 hours coverage', 'Engagement session', '150+ edited photos', 'Online gallery'],
        includes: ['Pre-wedding consultation', 'Professional editing', 'High-resolution images', 'Online sharing gallery']
      },
      {
        id: 'standard',
        name: 'Complete Package',
        description: 'Our most popular choice for full wedding coverage',
        price: 2500,
        duration: '8 hours',
        features: ['8 hours coverage', 'Engagement session', '300+ edited photos', 'Online gallery', 'Print release'],
        includes: ['Pre-wedding consultation', 'Professional editing', 'High-resolution images', 'Online sharing gallery', 'Print release', 'USB drive'],
        popular: true
      },
      {
        id: 'premium',
        name: 'Luxury Package',
        description: 'Complete coverage with premium add-ons and second photographer',
        price: 4000,
        duration: '10 hours',
        features: ['10 hours coverage', 'Second photographer', 'Engagement session', '500+ edited photos', 'Wedding album', 'Online gallery'],
        includes: ['Pre-wedding consultation', 'Two professional photographers', 'Professional editing', 'High-resolution images', 'Custom wedding album', 'Online sharing gallery', 'Print release', 'USB drive', 'Same-day preview']
      }
    ],
    policies: {
      cancellation: 'Cancellation allowed up to 30 days before event with 50% refund',
      refund: 'Refunds processed within 5-7 business days',
      rescheduling: 'Free rescheduling allowed once, subject to availability'
    },
    availability: ['2024-06-15', '2024-07-20', '2024-08-10', '2024-09-14', '2024-10-05'],
    tags: ['wedding', 'portrait', 'candid', 'romantic', 'professional']
  };

  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showBookingFlow, setShowBookingFlow] = useState(false);

  // Handle package selection
  const handlePackageSelect = useCallback((pkg: Package) => {
    setSelectedPackage(pkg);
    setShowBookingFlow(true);
  }, []);

  // Handle booking initiation
  const handleBookNow = useCallback(() => {
    if (!selectedPackage) {
      alert('Please select a package first');
      return;
    }
    
    if (!selectedDate) {
      alert('Please select a date for your event');
      return;
    }

    // Navigate to booking system with package and date info
    navigate('booking');
  }, [selectedPackage, selectedDate, navigate]);

  // Handle contact vendor
  const handleContactVendor = useCallback(() => {
    navigate('chat');
  }, [navigate]);

  // Render stars
  const renderStars = useCallback((rating: number) => {
    return [...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('services')}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Services
          </Button>
          <Button variant="ghost" size="sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </Button>
        </div>

        {service.promoted && (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-2 rounded-lg mb-4">
            <span className="text-sm font-medium">⭐ Featured Vendor</span>
          </div>
        )}
      </div>

      {/* Image Gallery */}
      <div className="relative">
        <div className="h-64 bg-gray-200 overflow-hidden">
          {service.images.length > 0 && (
            <ImageWithFallback
              src={service.images[currentImageIndex]}
              alt={service.title}
              className="w-full h-full object-cover"
            />
          )}
        </div>
        
        {/* Image Navigation */}
        {service.images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImageIndex(prev => prev === 0 ? service.images.length - 1 : prev - 1)}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => setCurrentImageIndex(prev => prev === service.images.length - 1 ? 0 : prev + 1)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            
            {/* Image Indicators */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {service.images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-2 h-2 rounded-full ${
                    index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Service Info */}
      <div className="p-4 space-y-6">
        {/* Basic Info */}
        <Card className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h1 className="text-xl font-semibold">{service.title}</h1>
                {service.verified && (
                  <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              
              <div className="flex items-center space-x-3 mb-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={service.vendorAvatar} />
                  <AvatarFallback>{service.vendorName.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{service.vendorName}</p>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <span>📍 {service.location}</span>
                    {service.isOnline && <div className="w-2 h-2 bg-green-500 rounded-full"></div>}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-3">
                <div className="flex items-center space-x-1">
                  {renderStars(service.rating)}
                  <span className="font-medium">{service.rating}</span>
                  <span className="text-muted-foreground">({service.reviewCount} reviews)</span>
                </div>
                <Badge variant="outline">{service.category}</Badge>
              </div>
              
              <p className="text-muted-foreground text-sm">{service.description}</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={handleContactVendor}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Message Vendor
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate('vendor-profile')}
            >
              View Profile
            </Button>
          </div>
        </Card>

        {/* Tabs Content */}
        <Tabs defaultValue="packages" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="packages">Packages</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="policies">Policies</TabsTrigger>
          </TabsList>
          
          {/* Packages Tab - WORKING PACKAGE SELECTION */}
          <TabsContent value="packages" className="space-y-4">
            <div className="space-y-4">
              {service.packages.map((pkg) => (
                <Card 
                  key={pkg.id} 
                  className={`p-4 cursor-pointer transition-all ${
                    selectedPackage?.id === pkg.id ? 'ring-2 ring-clkdit-purple bg-purple-50' : 'hover:shadow-md'
                  } ${pkg.popular ? 'border-clkdit-purple' : ''}`}
                  onClick={() => handlePackageSelect(pkg)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold">{pkg.name}</h3>
                        {pkg.popular && (
                          <Badge className="bg-clkdit-purple text-white">Most Popular</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{pkg.description}</p>
                      {pkg.duration && (
                        <p className="text-sm font-medium text-clkdit-purple">Duration: {pkg.duration}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">${pkg.price.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Features:</h4>
                    <ul className="grid grid-cols-2 gap-1 text-sm">
                      {pkg.features.map((feature, index) => (
                        <li key={index} className="flex items-center space-x-2">
                          <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t">
                    <h4 className="font-medium text-sm mb-2">Includes:</h4>
                    <div className="flex flex-wrap gap-1">
                      {pkg.includes.map((item, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Booking Section - WORKING BOOK NOW */}
            {selectedPackage && (
              <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-clkdit-purple">
                <h3 className="font-semibold mb-3">Complete Your Booking</h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-2">Selected Package:</p>
                    <div className="flex justify-between items-center">
                      <span>{selectedPackage.name}</span>
                      <span className="font-bold">${selectedPackage.price.toLocaleString()}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2">Select Your Event Date:</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {selectedDate ? selectedDate.toLocaleDateString() : 'Choose date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setSelectedPackage(null)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      className="flex-1 clkdit-button-gradient"
                      onClick={handleBookNow}
                      disabled={!selectedDate}
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Gallery Tab */}
          <TabsContent value="gallery">
            <div className="grid grid-cols-2 gap-2">
              {service.images.map((image, index) => (
                <div 
                  key={index} 
                  className="aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => setCurrentImageIndex(index)}
                >
                  <ImageWithFallback
                    src={image}
                    alt={`Gallery image ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform"
                  />
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    {renderStars(service.rating)}
                    <span className="text-xl font-bold">{service.rating}</span>
                  </div>
                  <p className="text-muted-foreground">Based on {service.reviewCount} reviews</p>
                </div>
                <Button variant="outline" onClick={() => navigate('write-review')}>
                  Write Review
                </Button>
              </div>

              <Separator />

              {/* Sample Reviews */}
              {[
                {
                  name: 'Emily Chen',
                  rating: 5,
                  date: '2 weeks ago',
                  comment: 'Sarah was absolutely amazing! She captured every moment perfectly and the photos exceeded our expectations. Highly recommend!'
                },
                {
                  name: 'Michael Rodriguez',
                  rating: 5,
                  date: '1 month ago',
                  comment: 'Professional, friendly, and incredibly talented. The engagement session was so much fun and the photos are stunning.'
                },
                {
                  name: 'Jessica Thompson',
                  rating: 4,
                  date: '2 months ago',
                  comment: 'Great experience overall. Sarah was very professional and the final photos were beautiful. Would definitely book again.'
                }
              ].map((review, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-start space-x-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>{review.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium">{review.name}</p>
                        <span className="text-sm text-muted-foreground">{review.date}</span>
                      </div>
                      <div className="flex items-center space-x-1 mb-2">
                        {renderStars(review.rating)}
                      </div>
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Policies Tab */}
          <TabsContent value="policies">
            <div className="space-y-4">
              <Card className="p-4">
                <h3 className="font-semibold mb-2">Cancellation Policy</h3>
                <p className="text-sm text-muted-foreground">{service.policies.cancellation}</p>
              </Card>
              
              <Card className="p-4">
                <h3 className="font-semibold mb-2">Refund Policy</h3>
                <p className="text-sm text-muted-foreground">{service.policies.refund}</p>
              </Card>
              
              <Card className="p-4">
                <h3 className="font-semibold mb-2">Rescheduling Policy</h3>
                <p className="text-sm text-muted-foreground">{service.policies.rescheduling}</p>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold mb-2">Response Time</h3>
                <p className="text-sm text-muted-foreground">
                  Average response time: {service.responseTime}
                </p>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}