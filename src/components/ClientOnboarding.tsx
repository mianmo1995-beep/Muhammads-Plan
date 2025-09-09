import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Progress } from './ui/progress';

interface ClientOnboardingProps {
  onComplete: () => void;
}

export default function ClientOnboarding({ onComplete }: ClientOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const eventTypes = [
    { id: 'wedding', name: 'Wedding', icon: '💍', description: 'Celebrate your special day' },
    { id: 'birthday', name: 'Birthday', icon: '🎂', description: 'Make birthdays memorable' },
    { id: 'corporate', name: 'Corporate', icon: '🏢', description: 'Professional events & meetings' },
    { id: 'anniversary', name: 'Anniversary', icon: '💕', description: 'Milestone celebrations' },
    { id: 'baby-shower', name: 'Baby Shower', icon: '👶', description: 'Welcome the little one' },
    { id: 'graduation', name: 'Graduation', icon: '🎓', description: 'Academic achievements' }
  ];

  const serviceInterests = [
    { id: 'photography', name: 'Photography', icon: '📸' },
    { id: 'videography', name: 'Videography', icon: '🎥' },
    { id: 'catering', name: 'Catering', icon: '🍽️' },
    { id: 'music', name: 'Music & DJ', icon: '🎵' },
    { id: 'flowers', name: 'Flowers & Decor', icon: '🌸' },
    { id: 'venue', name: 'Venues', icon: '🏛️' },
    { id: 'planning', name: 'Event Planning', icon: '📋' },
    { id: 'transportation', name: 'Transportation', icon: '🚗' }
  ];

  const planningTools = [
    {
      id: 'moodboard',
      title: 'Moodboards',
      description: 'Create visual inspiration boards to share your vision with vendors',
      icon: '🎨',
      features: ['Upload inspiration images', 'Share with vendors', 'Collaborative editing']
    },
    {
      id: 'calendar',
      title: 'Event Calendar',
      description: 'Keep track of important dates and vendor appointments',
      icon: '📅',
      features: ['Milestone tracking', 'Vendor deadlines', 'Automatic reminders']
    },
    {
      id: 'guest-list',
      title: 'Guest Management',
      description: 'Organize your guest list and manage RSVPs',
      icon: '👥',
      features: ['RSVP tracking', 'Dietary preferences', 'Seating arrangements']
    }
  ];

  const [selectedEventType, setSelectedEventType] = useState<string>('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const progress = (currentStep / totalSteps) * 100;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>What type of event are you planning?</h2>
              <p className="text-muted-foreground">This helps us recommend the right vendors for you</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {eventTypes.map((event) => (
                <Card
                  key={event.id}
                  className={`p-4 cursor-pointer transition-all ${
                    selectedEventType === event.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedEventType(event.id)}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-2">{event.icon}</div>
                    <h3 className="mb-1">{event.name}</h3>
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                  </div>
                </Card>
              ))}
            </div>

            {selectedEventType && (
              <Card className="p-4 bg-green-50 border-green-200">
                <div className="space-y-4">
                  <h3>Event Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="event-date">Event Date</Label>
                      <Input id="event-date" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="guest-count">Expected Guests</Label>
                      <select className="w-full h-10 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border border-input bg-input-background rounded-md">
                        <option>10-25</option>
                        <option>25-50</option>
                        <option>50-100</option>
                        <option>100-200</option>
                        <option>200+</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="budget">Estimated Budget</Label>
                    <select className="w-full h-10 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border border-input bg-input-background rounded-md">
                      <option>Under $1,000</option>
                      <option>$1,000 - $5,000</option>
                      <option>$5,000 - $10,000</option>
                      <option>$10,000 - $25,000</option>
                      <option>$25,000+</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="location">Event Location</Label>
                    <Input id="location" placeholder="City, State or specific venue" />
                  </div>
                </div>
              </Card>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>What services do you need?</h2>
              <p className="text-muted-foreground">Select all services you're interested in</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {serviceInterests.map((service) => (
                <Card
                  key={service.id}
                  className={`p-4 cursor-pointer transition-all ${
                    selectedServices.includes(service.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:border-gray-300'
                  }`}
                  onClick={() => toggleService(service.id)}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">{service.icon}</div>
                    <p className="text-sm">{service.name}</p>
                  </div>
                </Card>
              ))}
            </div>

            {selectedServices.length > 0 && (
              <Card className="p-4 bg-blue-50 border-blue-200">
                <h3 className="mb-3">Service Preferences</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="style">Preferred Style</Label>
                    <select className="w-full h-10 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border border-input bg-input-background rounded-md">
                      <option>Classic & Traditional</option>
                      <option>Modern & Contemporary</option>
                      <option>Rustic & Vintage</option>
                      <option>Elegant & Luxurious</option>
                      <option>Fun & Casual</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="priorities">Top Priorities</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {['Quality', 'Budget-friendly', 'Quick turnaround', 'Experience', 'Local vendors', 'Eco-friendly'].map((priority) => (
                        <div key={priority} className="flex items-center space-x-2">
                          <Checkbox id={priority} />
                          <Label htmlFor={priority} className="text-sm">{priority}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>Meet your planning tools</h2>
              <p className="text-muted-foreground">Discover features that will make planning easier</p>
            </div>

            <div className="space-y-4">
              {planningTools.map((tool) => (
                <Card key={tool.id} className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl flex items-center justify-center text-2xl">
                      {tool.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-2">{tool.title}</h3>
                      <p className="text-muted-foreground mb-3">{tool.description}</p>
                      <div className="space-y-1">
                        {tool.features.map((feature, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                            <span className="text-sm text-muted-foreground">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="mb-2">You're all set!</h3>
                <p className="text-muted-foreground">Start exploring vendors and begin planning your perfect event</p>
              </div>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1>Welcome to EventCraft</h1>
            <p className="text-muted-foreground">Step {currentStep} of {totalSteps}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Progress</div>
            <div className="text-lg">{Math.round(progress)}%</div>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        {renderStep()}
      </div>

      {/* Navigation */}
      <div className="bg-white border-t border-gray-200 p-6">
        <div className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            Previous
          </Button>
          <Button 
            onClick={nextStep}
            disabled={currentStep === 1 && !selectedEventType}
          >
            {currentStep === totalSteps ? 'Start Planning' : 'Next Step'}
          </Button>
        </div>
      </div>
    </div>
  );
}