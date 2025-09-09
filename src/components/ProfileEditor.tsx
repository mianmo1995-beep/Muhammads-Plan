import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

interface ProfileEditorProps {
  navigate: (page: string) => void;
  userRole: 'vendor' | 'client' | 'admin';
}

export default function ProfileEditor({ navigate, userRole }: ProfileEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    // Basic Info
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah@example.com',
    phone: '+1 (555) 123-4567',
    bio: 'Professional event planner with 5+ years of experience creating unforgettable moments.',
    location: 'San Francisco, CA',
    website: 'https://sarahevents.com',
    
    // Vendor-specific
    businessName: 'Sarah\'s Event Planning',
    businessType: 'Event Planning',
    services: ['Wedding Planning', 'Corporate Events', 'Birthday Parties'],
    yearsExperience: 5,
    teamSize: 3,
    coverage: ['San Francisco', 'Bay Area', 'Napa Valley'],
    
    // Settings
    notifications: {
      email: true,
      sms: true,
      push: true,
      marketing: false
    },
    privacy: {
      showEmail: false,
      showPhone: true,
      showLocation: true
    },
    
    // Availability
    availability: {
      monday: true,
      tuesday: true,
      wednesday: true,
      thursday: true,
      friday: true,
      saturday: true,
      sunday: false
    }
  });

  const [activeTab, setActiveTab] = useState('basic');

  const handleSave = () => {
    // In real app, this would save to backend
    console.log('Saving profile:', profileData);
    setIsEditing(false);
    // Show success toast
  };

  const addService = (service: string) => {
    if (service && !profileData.services.includes(service)) {
      setProfileData(prev => ({
        ...prev,
        services: [...prev.services, service]
      }));
    }
  };

  const removeService = (service: string) => {
    setProfileData(prev => ({
      ...prev,
      services: prev.services.filter(s => s !== service)
    }));
  };

  const tabs = [
    { id: 'basic', name: 'Basic Info', icon: '👤' },
    { id: 'business', name: 'Business', icon: '🏢', vendorOnly: true },
    { id: 'settings', name: 'Settings', icon: '⚙️' },
    { id: 'privacy', name: 'Privacy', icon: '🔒' }
  ];

  const businessTypes = [
    'Photography', 'Videography', 'Catering', 'Venue', 'Music & DJ',
    'Flowers & Decor', 'Wedding Planning', 'Event Planning', 'Transportation',
    'Beauty & Makeup', 'Entertainment', 'Other'
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('settings')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Settings
            </Button>
            <h1>Edit Profile</h1>
            <p className="text-muted-foreground">Manage your profile information</p>
          </div>
          <div className="flex space-x-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  Save Changes
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </div>
        </div>

        {/* Profile Header */}
        <Card className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="w-20 h-20">
                <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b25c96be?w=150&h=150&fit=crop&auto=format" />
                <AvatarFallback>{profileData.firstName[0]}{profileData.lastName[0]}</AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </Button>
              )}
            </div>
            <div className="flex-1">
              <h2>{profileData.firstName} {profileData.lastName}</h2>
              <p className="text-muted-foreground">{profileData.email}</p>
              {userRole === 'vendor' && (
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="outline">{profileData.businessType}</Badge>
                  <Badge className="bg-green-100 text-green-800">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Verified
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="p-6">
        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg overflow-x-auto">
          {tabs.filter(tab => !tab.vendorOnly || userRole === 'vendor').map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab(tab.id)}
              className="flex-shrink-0"
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </Button>
          ))}
        </div>

        {/* Basic Info Tab */}
        {activeTab === 'basic' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="mb-4">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>First Name</Label>
                  <Input
                    value={profileData.firstName}
                    onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Last Name</Label>
                  <Input
                    value={profileData.lastName}
                    onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
              </div>
              <div className="mt-4">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={!isEditing}
                />
              </div>
              <div className="mt-4">
                <Label>Phone</Label>
                <Input
                  value={profileData.phone}
                  onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={!isEditing}
                />
              </div>
              <div className="mt-4">
                <Label>Location</Label>
                <Input
                  value={profileData.location}
                  onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                  disabled={!isEditing}
                  placeholder="City, State/Country"
                />
              </div>
              <div className="mt-4">
                <Label>Bio</Label>
                <Textarea
                  value={profileData.bio}
                  onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                  disabled={!isEditing}
                  rows={3}
                  placeholder="Tell us about yourself..."
                />
              </div>
              {profileData.website && (
                <div className="mt-4">
                  <Label>Website</Label>
                  <Input
                    value={profileData.website}
                    onChange={(e) => setProfileData(prev => ({ ...prev, website: e.target.value }))}
                    disabled={!isEditing}
                    placeholder="https://your-website.com"
                  />
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Business Tab (Vendor Only) */}
        {activeTab === 'business' && userRole === 'vendor' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="mb-4">Business Information</h3>
              <div className="space-y-4">
                <div>
                  <Label>Business Name</Label>
                  <Input
                    value={profileData.businessName}
                    onChange={(e) => setProfileData(prev => ({ ...prev, businessName: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Business Type</Label>
                  <select
                    className="w-full p-2 border rounded-lg"
                    value={profileData.businessType}
                    onChange={(e) => setProfileData(prev => ({ ...prev, businessType: e.target.value }))}
                    disabled={!isEditing}
                  >
                    {businessTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Years of Experience</Label>
                    <Input
                      type="number"
                      value={profileData.yearsExperience}
                      onChange={(e) => setProfileData(prev => ({ ...prev, yearsExperience: parseInt(e.target.value) }))}
                      disabled={!isEditing}
                    />
                  </div>
                  <div>
                    <Label>Team Size</Label>
                    <Input
                      type="number"
                      value={profileData.teamSize}
                      onChange={(e) => setProfileData(prev => ({ ...prev, teamSize: parseInt(e.target.value) }))}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="mb-4">Services Offered</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {profileData.services.map((service) => (
                  <Badge key={service} variant="outline" className="flex items-center space-x-1">
                    <span>{service}</span>
                    {isEditing && (
                      <button
                        onClick={() => removeService(service)}
                        className="ml-1 text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    )}
                  </Badge>
                ))}
              </div>
              {isEditing && (
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add a service..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addService(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                  <Button variant="outline">Add</Button>
                </div>
              )}
            </Card>

            <Card className="p-6">
              <h3 className="mb-4">Service Coverage</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {profileData.coverage.map((area) => (
                  <Badge key={area} variant="outline">
                    {area}
                  </Badge>
                ))}
              </div>
              {isEditing && (
                <div className="flex space-x-2">
                  <Input placeholder="Add coverage area..." />
                  <Button variant="outline">Add</Button>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive updates via email</p>
                  </div>
                  <Switch
                    checked={profileData.notifications.email}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, email: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>SMS Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive urgent updates via SMS</p>
                  </div>
                  <Switch
                    checked={profileData.notifications.sms}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, sms: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">Browser and app notifications</p>
                  </div>
                  <Switch
                    checked={profileData.notifications.push}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, push: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Marketing Communications</Label>
                    <p className="text-sm text-muted-foreground">Tips, promotions, and newsletters</p>
                  </div>
                  <Switch
                    checked={profileData.notifications.marketing}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, marketing: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </Card>

            {userRole === 'vendor' && (
              <Card className="p-6">
                <h3 className="mb-4">Availability</h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(profileData.availability).map(([day, available]) => (
                    <div key={day} className="flex items-center justify-between">
                      <Label className="capitalize">{day}</Label>
                      <Switch
                        checked={available}
                        onCheckedChange={(checked) => 
                          setProfileData(prev => ({
                            ...prev,
                            availability: { ...prev.availability, [day]: checked }
                          }))
                        }
                        disabled={!isEditing}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="mb-4">Privacy Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Email Publicly</Label>
                    <p className="text-sm text-muted-foreground">Display your email on your profile</p>
                  </div>
                  <Switch
                    checked={profileData.privacy.showEmail}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        privacy: { ...prev.privacy, showEmail: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Phone Number</Label>
                    <p className="text-sm text-muted-foreground">Display your phone on your profile</p>
                  </div>
                  <Switch
                    checked={profileData.privacy.showPhone}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        privacy: { ...prev.privacy, showPhone: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Location</Label>
                    <p className="text-sm text-muted-foreground">Display your location on your profile</p>
                  </div>
                  <Switch
                    checked={profileData.privacy.showLocation}
                    onCheckedChange={(checked) => 
                      setProfileData(prev => ({
                        ...prev,
                        privacy: { ...prev.privacy, showLocation: checked }
                      }))
                    }
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-red-50 border-red-200">
              <h3 className="mb-4 text-red-800">Danger Zone</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full text-red-600 border-red-300 hover:bg-red-50">
                  Deactivate Account
                </Button>
                <Button variant="outline" className="w-full text-red-600 border-red-300 hover:bg-red-50">
                  Delete Account
                </Button>
              </div>
              <p className="text-sm text-red-600 mt-3">
                These actions cannot be undone. Please contact support if you need help.
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}