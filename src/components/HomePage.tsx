import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';
import Logo from './ui/Logo';

interface HomePageProps {
  navigate: (page: string) => void;
  userRole?: 'vendor' | 'client' | 'admin' | null;
}

export default function HomePage({ navigate, userRole }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const carouselItems = [
    {
      id: 1,
      title: 'Apki Perfect Shaadi',
      subtitle: 'Pakistan ke behtareen wedding vendors discover karein',
      image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=240&fit=crop&auto=format',
      cta: 'Wedding Vendors Dhundein'
    },
    {
      id: 2,
      title: 'Mehendi & Baraat Events',
      subtitle: 'Traditional Pakistani functions ke liye vendors',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=240&fit=crop&auto=format',
      cta: 'Event Plan Karein'
    },
    {
      id: 3,
      title: 'Birthday Celebrations',
      subtitle: 'Har birthday ko memorable banayein',
      image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=240&fit=crop&auto=format',
      cta: 'Start Karein'
    }
  ];

  const eventTypes = [
    { id: 'wedding', name: 'Weddings', icon: '💒', count: '1,200+ vendors', urdu: 'شادی' },
    { id: 'mehendi', name: 'Mehendi', icon: '🤲', count: '800+ vendors', urdu: 'مہندی' },
    { id: 'birthday', name: 'Birthdays', icon: '🎂', count: '650+ vendors', urdu: 'سالگرہ' },
    { id: 'corporate', name: 'Corporate', icon: '🏢', count: '400+ vendors', urdu: 'کارپوریٹ' },
    { id: 'aqiqah', name: 'Aqiqah', icon: '👶', count: '300+ vendors', urdu: 'عقیقہ' },
    { id: 'other', name: 'Other Events', icon: '🎉', count: '500+ vendors', urdu: 'دیگر' }
  ];

  const featuredVendors = [
    {
      id: 1,
      name: 'Zara Malik Photography',
      category: 'Photography',
      rating: 4.9,
      reviewCount: 142,
      startingPrice: 275000,
      image: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=100&h=100&fit=crop&auto=format',
      featured: true,
      location: 'Defence, Karachi'
    },
    {
      id: 2,
      name: 'Royal Garden Marquee',
      category: 'Venue',
      rating: 4.8,
      reviewCount: 96,
      startingPrice: 485000,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=100&h=100&fit=crop&auto=format',
      featured: true,
      location: 'DHA, Lahore'
    },
    {
      id: 3,
      name: 'Taste of Pakistan Catering',
      category: 'Catering',
      rating: 4.7,
      reviewCount: 168,
      startingPrice: 2800,
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&auto=format',
      featured: true,
      location: 'F-7, Islamabad'
    }
  ];

  const filteredVendors = selectedCategory === 'all' 
    ? featuredVendors 
    : featuredVendors.filter(vendor => vendor.category.toLowerCase().includes(selectedCategory));

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`w-3 h-3 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <Logo variant="compact" size="md" />
          
          {userRole ? (
            <div className="flex space-x-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('notifications')}>
                <div className="relative">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                  </svg>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                </div>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('settings')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate(userRole === 'vendor' ? 'vendor-dashboard' : userRole === 'admin' ? 'admin-dashboard' : 'client-dashboard')}
              >
                Dashboard
              </Button>
            </div>
          ) : (
            <div className="flex space-x-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('settings')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Button>
              <Button className="clkdit-button-gradient" onClick={() => navigate('role-selection')}>
                Get Started
              </Button>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Input
            placeholder="Search for vendors, services, or locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 clkdit-border-gradient"
          />
          <svg className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Hero Carousel */}
        <div>
          <div className="relative rounded-xl overflow-hidden">
            <div className="h-48 clkdit-gradient relative">
              <ImageWithFallback
                src={carouselItems[currentSlide].image}
                alt={carouselItems[currentSlide].title}
                className="w-full h-full object-cover mix-blend-overlay"
              />
              <div className="absolute inset-0 bg-black/20"></div>
              <div className="absolute inset-0 p-6 flex flex-col justify-center text-white">
                <h2 className="text-2xl mb-2 font-bold">{carouselItems[currentSlide].title}</h2>
                <p className="text-white/90 mb-4">{carouselItems[currentSlide].subtitle}</p>
                <Button className="w-fit bg-white text-clkdit-purple hover:bg-white/90">
                  {carouselItems[currentSlide].cta}
                </Button>
              </div>
            </div>
            
            {/* Carousel Dots */}
            <div className="absolute bottom-4 right-4 flex space-x-2">
              {carouselItems.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentSlide ? 'bg-white' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Event Planning Bar */}
        <Card className="p-6 clkdit-gradient">
          <h2 className="mb-4 text-white">Plan Your Event</h2>
          <div className="grid grid-cols-2 gap-3">
            {eventTypes.map((type) => (
              <Card 
                key={type.id}
                className="p-4 cursor-pointer hover:shadow-md transition-all bg-white/90 hover:bg-white"
                onClick={() => navigate('services')}
              >
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{type.icon}</div>
                  <div>
                    <h3 className="text-sm font-medium">{type.name}</h3>
                    <p className="text-xs text-muted-foreground">{type.count}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>

        {/* Featured Vendors */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2>Featured Vendors</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('services')}>
              View All
            </Button>
          </div>

          {/* Category Filter */}
          <div className="flex space-x-2 mb-4 overflow-x-auto">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
              className={selectedCategory === 'all' ? 'clkdit-button-gradient' : ''}
            >
              All
            </Button>
            {['photography', 'venue', 'catering'].map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={`capitalize ${selectedCategory === category ? 'clkdit-button-gradient' : ''}`}
              >
                {category}
              </Button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredVendors.map((vendor) => (
              <Card 
                key={vendor.id} 
                className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate('vendor-profile')}
              >
                <div className="flex items-center space-x-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={vendor.image} />
                    <AvatarFallback>{vendor.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <h3 className="text-sm font-medium">{vendor.name}</h3>
                        <p className="text-xs text-muted-foreground">{vendor.category} • {vendor.location}</p>
                      </div>
                      {vendor.featured && (
                        <Badge className="bg-clkdit-light-purple text-clkdit-purple text-xs">Featured</Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <div className="flex">{renderStars(vendor.rating)}</div>
                        <span className="text-xs">({vendor.reviewCount})</span>
                      </div>
                      <p className="text-sm font-medium">
                        From ${vendor.startingPrice.toLocaleString()}
                        {vendor.category === 'Catering' && '/person'}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <Card className="p-6 text-center clkdit-gradient">
          <h2 className="mb-2 text-white">Ready to Start Planning?</h2>
          <p className="text-white/90 mb-4">Join thousands of happy couples and event planners</p>
          <div className="flex space-x-3">
            <Button 
              className="flex-1 bg-white text-clkdit-purple hover:bg-white/90" 
              onClick={() => navigate('role-selection')}
            >
              Get Started
            </Button>
            <Button 
              variant="outline" 
              className="flex-1 border-white text-white hover:bg-white/10"
              onClick={() => navigate('services')}
            >
              Browse Vendors
            </Button>
          </div>
        </Card>

        {/* Powered by CLKDIT */}
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground mb-2">Powered by</p>
          <Logo variant="compact" size="sm" showText={false} />
        </div>
      </div>
    </div>
  );
}