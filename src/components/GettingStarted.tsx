import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useApp } from '../utils/app-context';
import LoadingStates from './LoadingStates';
import Logo from './ui/Logo';

interface GettingStartedProps {
  navigate: (page: string) => void;
  userRole?: 'vendor' | 'client' | 'admin' | null;
  onLoginPrompt?: () => void;
}

export default function GettingStarted({ navigate, userRole, onLoginPrompt }: GettingStartedProps) {
  const [selectedEventType, setSelectedEventType] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  
  const { services, loadServices, loading } = useApp();

  // Load services when component mounts
  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const eventTypes = [
    { id: 'wedding', name: 'Wedding', icon: '💒', description: 'Plan your perfect shaadi' },
    { id: 'mehendi', name: 'Mehendi', icon: '🤲', description: 'Beautiful henna ceremony' },
    { id: 'birthday', name: 'Birthday Party', icon: '🎂', description: 'Celebrate with family & friends' },
    { id: 'corporate', name: 'Corporate Event', icon: '🏢', description: 'Professional meetings & conferences' },
    { id: 'anniversary', name: 'Anniversary', icon: '❤️', description: 'Romantic celebrations' },
    { id: 'graduation', name: 'Graduation', icon: '🎓', description: 'Celebrate achievements' },
    { id: 'aqiqah', name: 'Aqiqah', icon: '👶', description: 'Welcome the new blessing' },
    { id: 'engagement', name: 'Engagement', icon: '💍', description: 'Celebrate your mangni' },
    { id: 'other', name: 'Other Event', icon: '🎉', description: 'Any special occasion' }
  ];

  const budgetRanges = [
    { id: 'under-1l', label: 'Under ₨1 Lakh', value: '<100000' },
    { id: '1l-5l', label: '₨1 - 5 Lakh', value: '100000-500000' },
    { id: '5l-10l', label: '₨5 - 10 Lakh', value: '500000-1000000' },
    { id: '10l-25l', label: '₨10 - 25 Lakh', value: '1000000-2500000' },
    { id: '25l-50l', label: '₨25 - 50 Lakh', value: '2500000-5000000' },
    { id: 'over-50l', label: '₨50 Lakh+', value: '>5000000' }
  ];

  const locations = [
    { id: 'karachi', label: 'Karachi', state: 'Sindh' },
    { id: 'lahore', label: 'Lahore', state: 'Punjab' },
    { id: 'islamabad', label: 'Islamabad', state: 'ICT' },
    { id: 'rawalpindi', label: 'Rawalpindi', state: 'Punjab' },
    { id: 'faisalabad', label: 'Faisalabad', state: 'Punjab' },
    { id: 'multan', label: 'Multan', state: 'Punjab' },
    { id: 'peshawar', label: 'Peshawar', state: 'KPK' },
    { id: 'quetta', label: 'Quetta', state: 'Balochistan' },
    { id: 'other', label: 'Other City', state: '' }
  ];

  const handleEventTypeSelect = (eventType: string) => {
    setSelectedEventType(eventType);
    setCurrentStep(2);
  };

  const handleBudgetSelect = (budget: string) => {
    setSelectedBudget(budget);
    setCurrentStep(3);
  };

  const handleLocationSelect = (location: string) => {
    setSelectedLocation(location);
    setCurrentStep(4);
  };

  const handleGetStarted = () => {
    if (!userRole) {
      // Show login prompt with selections preserved
      onLoginPrompt?.();
      return;
    }
    
    // Navigate to event creation with preferences
    navigate('event-manager');
  };

  const handleBrowseVendors = () => {
    navigate('services');
  };

  const handleSkipToDemo = () => {
    navigate('services');
  };

  const progressPercentage = (currentStep / 4) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between">
          <Logo variant="compact" size="md" />
          <div className="flex space-x-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('services')}>
              Browse Vendors
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('home')}>
              Home
            </Button>
            {!userRole && (
              <Button className="clkdit-button-gradient" size="sm" onClick={() => navigate('login')}>
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold">Plan Your Event</h1>
            <span className="text-sm text-muted-foreground">Step {currentStep} of 4</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="clkdit-gradient h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Step 1: Event Type */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl mb-2">What type of event are you planning?</h2>
              <p className="text-muted-foreground">Choose the event type that best fits your occasion</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {eventTypes.map((type) => (
                <Card 
                  key={type.id}
                  className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                    selectedEventType === type.id ? 'ring-2 ring-clkdit-purple bg-purple-50' : ''
                  }`}
                  onClick={() => handleEventTypeSelect(type.id)}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-3">{type.icon}</div>
                    <h3 className="font-medium mb-1">{type.name}</h3>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                  </div>
                </Card>
              ))}
            </div>

            <div className="text-center pt-6">
              <Button variant="outline" onClick={handleSkipToDemo}>
                Skip for now - Browse vendors
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Budget */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl mb-2">What's your budget range?</h2>
              <p className="text-muted-foreground">This helps us show you vendors that fit your budget</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {budgetRanges.map((range) => (
                <Card 
                  key={range.id}
                  className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                    selectedBudget === range.value ? 'ring-2 ring-clkdit-purple bg-purple-50' : ''
                  }`}
                  onClick={() => handleBudgetSelect(range.value)}
                >
                  <div className="text-center">
                    <h3 className="font-medium">{range.label}</h3>
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex space-x-3">
              <Button variant="outline" onClick={() => setCurrentStep(1)}>
                Back
              </Button>
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setCurrentStep(3)}
                disabled={!selectedBudget}
              >
                Skip Budget
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl mb-2">Where is your event?</h2>
              <p className="text-muted-foreground">We'll show you local vendors in your area</p>
            </div>

            <div className="space-y-3">
              {locations.map((location) => (
                <Card 
                  key={location.id}
                  className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                    selectedLocation === location.id ? 'ring-2 ring-clkdit-purple bg-purple-50' : ''
                  }`}
                  onClick={() => handleLocationSelect(location.id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-clkdit-purple rounded-full"></div>
                    <div>
                      <h3 className="font-medium">{location.label}</h3>
                      {location.state && (
                        <p className="text-sm text-muted-foreground">{location.state}</p>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex space-x-3">
              <Button variant="outline" onClick={() => setCurrentStep(2)}>
                Back
              </Button>
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setCurrentStep(4)}
                disabled={!selectedLocation}
              >
                Skip Location
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Summary and CTA */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl mb-2">Perfect! Let's find your vendors</h2>
              <p className="text-muted-foreground">Based on your preferences, we'll show you the best matches</p>
            </div>

            <Card className="p-6 bg-purple-50 border-purple-200">
              <h3 className="font-medium mb-4">Your Event Details:</h3>
              <div className="space-y-2">
                {selectedEventType && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Event Type:</span>
                    <span className="font-medium">
                      {eventTypes.find(t => t.id === selectedEventType)?.name}
                    </span>
                  </div>
                )}
                {selectedBudget && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Budget:</span>
                    <span className="font-medium">
                      {budgetRanges.find(b => b.value === selectedBudget)?.label}
                    </span>
                  </div>
                )}
                {selectedLocation && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location:</span>
                    <span className="font-medium">
                      {locations.find(l => l.id === selectedLocation)?.label}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {!userRole && (
              <Card className="p-4 bg-yellow-50 border-yellow-200">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center mt-0.5">
                    <svg className="w-4 h-4 text-yellow-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-yellow-800">Sign up to continue</h4>
                    <p className="text-sm text-yellow-700">Create an account to save your preferences and contact vendors</p>
                  </div>
                </div>
              </Card>
            )}

            <div className="space-y-3">
              <Button 
                className="w-full clkdit-button-gradient"
                onClick={handleGetStarted}
              >
                {userRole ? 'Start Planning My Event' : 'Sign Up & Start Planning'}
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleBrowseVendors}
              >
                Browse All Vendors
              </Button>
            </div>

            <div className="flex space-x-3">
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(3)}>
                Back
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(1)} className="flex-1">
                Start Over
              </Button>
            </div>
          </div>
        )}

        {/* Bottom Section */}
        <div className="text-center pt-12 pb-8">
          <p className="text-sm text-muted-foreground mb-4">
            Join over 10,000 happy event planners who found their perfect vendors
          </p>
          <div className="flex justify-center space-x-6 text-xs text-muted-foreground">
            <span>✓ Verified vendors</span>
            <span>✓ Real reviews</span>
            <span>✓ Secure payments</span>
          </div>
        </div>
      </div>
    </div>
  );
}