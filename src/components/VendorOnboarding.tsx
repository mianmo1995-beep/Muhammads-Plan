import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface VendorOnboardingProps {
  onComplete: () => void;
}

export default function VendorOnboarding({ onComplete }: VendorOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const steps = [
    { number: 1, title: 'Business Profile', description: 'Tell us about your business' },
    { number: 2, title: 'Services & Pricing', description: 'What services do you offer?' },
    { number: 3, title: 'Portfolio', description: 'Showcase your work' },
    { number: 4, title: 'Payment Setup', description: 'Configure your payment details' }
  ];

  const serviceCategories = [
    { id: 'photography', name: 'Photography', icon: '📸' },
    { id: 'videography', name: 'Videography', icon: '🎥' },
    { id: 'catering', name: 'Catering', icon: '🍽️' },
    { id: 'music', name: 'Music & DJ', icon: '🎵' },
    { id: 'flowers', name: 'Flowers & Decor', icon: '🌸' },
    { id: 'venue', name: 'Venues', icon: '🏛️' },
    { id: 'planning', name: 'Event Planning', icon: '📋' },
    { id: 'transportation', name: 'Transportation', icon: '🚗' }
  ];

  const pricingTypes = [
    { 
      id: 'fixed', 
      name: 'Fixed Price', 
      description: 'Set packages with fixed pricing',
      icon: '💰'
    },
    { 
      id: 'bidding', 
      name: 'Custom Quotes', 
      description: 'Provide custom quotes for each project',
      icon: '📝'
    },
    { 
      id: 'milestone', 
      name: 'Milestone Payments', 
      description: 'Break payments into project milestones',
      icon: '📈'
    }
  ];

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPricing, setSelectedPricing] = useState<string[]>([]);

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

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const togglePricing = (pricingId: string) => {
    setSelectedPricing(prev =>
      prev.includes(pricingId)
        ? prev.filter(id => id !== pricingId)
        : [...prev, pricingId]
    );
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>Let's set up your business profile</h2>
              <p className="text-muted-foreground">This information will be visible to potential clients</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="businessName">Business Name *</Label>
                <Input id="businessName" placeholder="e.g., Alex Photography Studio" />
              </div>

              <div>
                <Label htmlFor="businessType">Business Type</Label>
                <select className="w-full h-10 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border border-input bg-input-background rounded-md">
                  <option>Sole Proprietorship</option>
                  <option>LLC</option>
                  <option>Corporation</option>
                  <option>Partnership</option>
                </select>
              </div>

              <div>
                <Label htmlFor="description">Business Description</Label>
                <Textarea 
                  id="description" 
                  placeholder="Tell clients about your experience, style, and what makes your services special..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" placeholder="+1 (555) 123-4567" />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" placeholder="hello@business.com" />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Business Location</Label>
                <Input id="location" placeholder="City, State" />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>What services do you offer?</h2>
              <p className="text-muted-foreground">Select all categories that apply to your business</p>
            </div>

            <div>
              <h3 className="mb-4">Service Categories</h3>
              <div className="grid grid-cols-2 gap-3">
                {serviceCategories.map((category) => (
                  <Card
                    key={category.id}
                    className={`p-4 cursor-pointer transition-all ${
                      selectedCategories.includes(category.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:border-gray-300'
                    }`}
                    onClick={() => toggleCategory(category.id)}
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">{category.icon}</div>
                      <p className="text-sm">{category.name}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-4">Pricing Structure</h3>
              <div className="space-y-3">
                {pricingTypes.map((pricing) => (
                  <Card
                    key={pricing.id}
                    className={`p-4 cursor-pointer transition-all ${
                      selectedPricing.includes(pricing.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:border-gray-300'
                    }`}
                    onClick={() => togglePricing(pricing.id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="text-xl">{pricing.icon}</div>
                      <div className="flex-1">
                        <h4 className="mb-1">{pricing.name}</h4>
                        <p className="text-sm text-muted-foreground">{pricing.description}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>Showcase your work</h2>
              <p className="text-muted-foreground">Upload photos and videos to attract more clients</p>
            </div>

            <Card className="p-6 border-dashed border-2 border-gray-300 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="mb-2">Upload Portfolio Images</h3>
              <p className="text-muted-foreground mb-4">Drag and drop images here or click to browse</p>
              <Button variant="outline">Choose Files</Button>
            </Card>

            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="portfolio-title">Portfolio Title</Label>
                <Input id="portfolio-title" placeholder="e.g., Wedding Photography 2024" />
              </div>
              <div>
                <Label htmlFor="portfolio-description">Description</Label>
                <Textarea 
                  id="portfolio-description" 
                  placeholder="Describe your portfolio and highlight your best work..."
                  rows={3}
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2>Payment Setup</h2>
              <p className="text-muted-foreground">Configure how you'll receive payments from clients</p>
            </div>

            <Card className="p-6 bg-blue-50 border-blue-200">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="mb-1">Secure Payments with Stripe</h3>
                  <p className="text-sm text-muted-foreground">We use Stripe to process payments securely. Your financial information is protected.</p>
                </div>
              </div>
            </Card>

            <div className="space-y-4">
              <div>
                <Label htmlFor="bank-account">Bank Account for Payouts</Label>
                <Input id="bank-account" placeholder="Account ending in ****1234" />
              </div>

              <div>
                <Label htmlFor="tax-id">Tax ID (Optional)</Label>
                <Input id="tax-id" placeholder="Federal Tax ID or SSN" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <select className="w-full h-10 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border border-input bg-input-background rounded-md">
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                    <option>GBP (£)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="payout-schedule">Payout Schedule</Label>
                  <select className="w-full h-10 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border border-input bg-input-background rounded-md">
                    <option>Weekly</option>
                    <option>Bi-weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
              </div>
            </div>

            <Card className="p-4 bg-yellow-50 border-yellow-200">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm">
                    <strong>Processing Fee:</strong> 2.9% + $0.30 per transaction
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Standard industry rates with no hidden fees
                  </p>
                </div>
              </div>
            </Card>

            <div className="flex items-center space-x-2">
              <Checkbox id="terms" />
              <Label htmlFor="terms" className="text-sm">
                I agree to the <span className="text-blue-600">Terms of Service</span> and <span className="text-blue-600">Privacy Policy</span>
              </Label>
            </div>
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
            <h1>Vendor Setup</h1>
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
          <Button onClick={nextStep}>
            {currentStep === totalSteps ? 'Complete Setup' : 'Next Step'}
          </Button>
        </div>
      </div>
    </div>
  );
}