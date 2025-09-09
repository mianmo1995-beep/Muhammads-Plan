import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { useAuth } from '../utils/supabase/auth-context';
import { api } from '../utils/api';
import * as Analytics from '../utils/google-analytics';

interface ServiceCreationProps {
  navigate: (page: string) => void;
  serviceId?: string; // If editing existing service
}

interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  features: string[];
}

export default function ServiceCreation({ navigate, serviceId }: ServiceCreationProps) {
  const { user, session } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'photography',
    basePrice: '',
    pricingType: 'fixed', // fixed, hourly, custom
    duration: '',
    location: 'travel-to-client',
    travelRadius: '25',
    instantBooking: false,
    customPackages: true,
    tags: [] as string[],
    gallery: [] as string[],
    availability: {
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: true,
      sunday: true
    }
  });

  const [packages, setPackages] = useState<ServicePackage[]>([
    {
      id: '1',
      name: 'Essential',
      description: 'Basic package for smaller events',
      price: 1500,
      duration: '6 hours',
      features: ['Professional photography', '300+ edited photos', 'Online gallery']
    }
  ]);

  const [currentTag, setCurrentTag] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState('');

  const categories = [
    'photography',
    'videography',
    'catering',
    'venues',
    'music',
    'flowers',
    'planning',
    'transportation',
    'other'
  ];

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, currentTag.trim()]
      });
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const addImage = () => {
    if (currentImageUrl.trim() && !formData.gallery.includes(currentImageUrl.trim())) {
      setFormData({
        ...formData,
        gallery: [...formData.gallery, currentImageUrl.trim()]
      });
      setCurrentImageUrl('');
    }
  };

  const removeImage = (imageToRemove: string) => {
    setFormData({
      ...formData,
      gallery: formData.gallery.filter(img => img !== imageToRemove)
    });
  };

  const addPackage = () => {
    const newPackage: ServicePackage = {
      id: Date.now().toString(),
      name: 'New Package',
      description: '',
      price: 0,
      duration: '',
      features: []
    };
    setPackages([...packages, newPackage]);
  };

  const updatePackage = (id: string, updates: Partial<ServicePackage>) => {
    setPackages(packages.map(pkg => 
      pkg.id === id ? { ...pkg, ...updates } : pkg
    ));
  };

  const removePackage = (id: string) => {
    setPackages(packages.filter(pkg => pkg.id !== id));
  };

  const addFeatureToPackage = (packageId: string, feature: string) => {
    if (feature.trim()) {
      updatePackage(packageId, {
        features: [...(packages.find(p => p.id === packageId)?.features || []), feature.trim()]
      });
    }
  };

  const removeFeatureFromPackage = (packageId: string, featureIndex: number) => {
    const pkg = packages.find(p => p.id === packageId);
    if (pkg) {
      updatePackage(packageId, {
        features: pkg.features.filter((_, index) => index !== featureIndex)
      });
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('Please fill in the required fields (Title and Description)');
      return;
    }

    try {
      if (!session?.access_token) {
        console.log('No session, redirecting to login');
        navigate('login');
        return;
      }

      const serviceData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        basePrice: formData.basePrice ? parseFloat(formData.basePrice) : null,
        pricingType: formData.pricingType,
        location: formData.location,
        travelRadius: formData.travelRadius ? parseInt(formData.travelRadius) : null,
        instantBooking: formData.instantBooking,
        customPackages: formData.customPackages,
        tags: formData.tags,
        gallery: formData.gallery,
        availability: formData.availability,
        packages: packages
      };

      console.log('Creating service:', serviceData);
      
      // Track service creation
      Analytics.trackServiceCreated(
        formData.category,
        formData.basePrice ? parseFloat(formData.basePrice) : 0
      );

      const response = await api.createService(serviceData, session.access_token);
      
      if (response.success && response.data) {
        console.log('Service created successfully:', response.data);
        navigate('vendor-dashboard');
      } else {
        console.error('Service creation failed:', response.error);
        alert('Failed to create service. Please try again.');
      }
    } catch (error) {
      console.error('Service creation error:', error);
      alert('Failed to create service. Please try again.');
    }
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
              onClick={() => navigate('vendor-dashboard')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Button>
            <h1>{serviceId ? 'Edit Service' : 'Create New Service'}</h1>
            <p className="text-muted-foreground">Set up your service listing</p>
          </div>
          <Button onClick={handleSave}>
            {serviceId ? 'Update Service' : 'Publish Service'}
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Basic Information */}
        <Card className="p-6">
          <h2 className="mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Service Title *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Wedding Photography"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2 border rounded-lg"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2">Description *</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your service, experience, and what makes you unique..."
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Tags</label>
              <div className="flex space-x-2 mb-2">
                <Input
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  placeholder="Add tags (e.g., outdoor, luxury, creative)"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button onClick={addTag} variant="outline">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="cursor-pointer" onClick={() => removeTag(tag)}>
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Pricing */}
        <Card className="p-6">
          <h2 className="mb-4">Pricing</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Pricing Type</label>
              <select
                value={formData.pricingType}
                onChange={(e) => setFormData({ ...formData, pricingType: e.target.value })}
                className="w-full p-2 border rounded-lg"
              >
                <option value="fixed">Fixed Price</option>
                <option value="hourly">Hourly Rate</option>
                <option value="custom">Custom Packages Only</option>
              </select>
            </div>

            {formData.pricingType !== 'custom' && (
              <div>
                <label className="block text-sm mb-2">
                  {formData.pricingType === 'hourly' ? 'Hourly Rate' : 'Base Price'} ($)
                </label>
                <Input
                  type="number"
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                  placeholder="0"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <h4>Custom Packages</h4>
                <p className="text-sm text-muted-foreground">Allow clients to choose from different package options</p>
              </div>
              <Switch
                checked={formData.customPackages}
                onCheckedChange={(checked) => setFormData({ ...formData, customPackages: checked })}
              />
            </div>
          </div>
        </Card>

        {/* Custom Packages */}
        {formData.customPackages && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2>Service Packages</h2>
              <Button onClick={addPackage} variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Package
              </Button>
            </div>

            <div className="space-y-4">
              {packages.map((pkg) => (
                <div key={pkg.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Input
                      value={pkg.name}
                      onChange={(e) => updatePackage(pkg.id, { name: e.target.value })}
                      placeholder="Package name"
                      className="font-medium"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removePackage(pkg.id)}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <label className="block text-sm mb-1">Price ($)</label>
                      <Input
                        type="number"
                        value={pkg.price}
                        onChange={(e) => updatePackage(pkg.id, { price: Number(e.target.value) })}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Duration</label>
                      <Input
                        value={pkg.duration}
                        onChange={(e) => updatePackage(pkg.id, { duration: e.target.value })}
                        placeholder="e.g., 6 hours"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-sm mb-1">Description</label>
                    <Textarea
                      value={pkg.description}
                      onChange={(e) => updatePackage(pkg.id, { description: e.target.value })}
                      placeholder="Package description"
                      rows={2}
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2">Features</label>
                    <div className="space-y-2">
                      {pkg.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <Input
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...pkg.features];
                              newFeatures[index] = e.target.value;
                              updatePackage(pkg.id, { features: newFeatures });
                            }}
                            placeholder="Feature description"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFeatureFromPackage(pkg.id, index)}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addFeatureToPackage(pkg.id, '')}
                      >
                        Add Feature
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Gallery */}
        <Card className="p-6">
          <h2 className="mb-4">Gallery</h2>
          <div className="space-y-4">
            <div className="flex space-x-2">
              <Input
                value={currentImageUrl}
                onChange={(e) => setCurrentImageUrl(e.target.value)}
                placeholder="Image URL"
              />
              <Button onClick={addImage} variant="outline">Add Image</Button>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {formData.gallery.map((image, index) => (
                <div key={index} className="relative aspect-video rounded-lg overflow-hidden border">
                  <img
                    src={image}
                    alt={`Gallery ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    onClick={() => removeImage(image)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Location & Availability */}
        <Card className="p-6">
          <h2 className="mb-4">Location & Availability</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Service Location</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full p-2 border rounded-lg"
              >
                <option value="travel-to-client">Travel to client location</option>
                <option value="my-location">At my location</option>
                <option value="both">Both options available</option>
              </select>
            </div>

            {formData.location !== 'my-location' && (
              <div>
                <label className="block text-sm mb-2">Travel Radius (miles)</label>
                <Input
                  type="number"
                  value={formData.travelRadius}
                  onChange={(e) => setFormData({ ...formData, travelRadius: e.target.value })}
                  placeholder="25"
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <h4>Instant Booking</h4>
                <p className="text-sm text-muted-foreground">Allow clients to book immediately</p>
              </div>
              <Switch
                checked={formData.instantBooking}
                onCheckedChange={(checked) => setFormData({ ...formData, instantBooking: checked })}
              />
            </div>
          </div>
        </Card>

        {/* Save Buttons */}
        <div className="flex space-x-3">
          <Button className="flex-1" onClick={handleSave}>
            {serviceId ? 'Update Service' : 'Publish Service'}
          </Button>
          <Button variant="outline" onClick={() => navigate('vendor-dashboard')}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}