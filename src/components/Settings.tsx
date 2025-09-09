import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { useAuth } from '../utils/supabase/auth-context';

interface SettingsProps {
  navigate?: (page: string) => void;
}

export default function Settings({ navigate }: SettingsProps) {
  const { profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    if (navigate) navigate('login');
  };
  const settingsCategories = [
    {
      title: 'Account',
      items: [
        {
          title: 'Edit Profile',
          description: 'Update your personal information',
          icon: '👤',
          action: () => navigate && navigate('profile-editor')
        },
        {
          title: 'Calendar Integration',
          description: 'Sync with Google, Outlook, and Apple Calendar',
          icon: '📅',
          action: () => navigate && navigate('calendar-integration')
        },
        {
          title: 'Payment Methods',
          description: 'Manage your payment options',
          icon: '💳',
          action: () => navigate && navigate('payment')
        }
      ]
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          title: 'Privacy Settings',
          description: 'Control who can see your information',
          icon: '🔒',
          toggle: true,
          value: true
        },
        {
          title: 'Two-Factor Authentication',
          description: 'Add an extra layer of security',
          icon: '🛡️',
          action: () => console.log('Setup 2FA'),
          badge: 'Recommended'
        },
        {
          title: 'Data Export',
          description: 'Download your data',
          icon: '📥',
          action: () => console.log('Export data')
        }
      ]
    },
    {
      title: 'Notifications',
      items: [
        {
          title: 'Push Notifications',
          description: 'Receive notifications on your device',
          icon: '🔔',
          toggle: true,
          value: true
        },
        {
          title: 'Email Updates',
          description: 'Get updates via email',
          icon: '📧',
          toggle: true,
          value: true
        },
        {
          title: 'SMS Notifications',
          description: 'Urgent updates via text message',
          icon: '💬',
          toggle: true,
          value: false
        },
        {
          title: 'Marketing Communications',
          description: 'Tips, promotions, and newsletters',
          icon: '📰',
          toggle: true,
          value: false
        }
      ]
    },
    {
      title: 'Advanced',
      items: [
        {
          title: 'Advanced Search',
          description: 'Enhanced search with filters',
          icon: '🔍',
          action: () => navigate && navigate('advanced-search')
        },
        {
          title: 'Dark Mode',
          description: 'Switch to dark theme',
          icon: '🌙',
          toggle: true,
          value: false
        },
        {
          title: 'Language',
          description: 'Change app language',
          icon: '🌍',
          action: () => console.log('Change language'),
          value: 'English'
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1>Settings</h1>
            <p className="text-muted-foreground">Manage your account and preferences</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate && navigate('help')}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Help
          </Button>
        </div>

        {/* Profile Summary */}
        <Card className="p-4">
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={profile?.avatar || "https://images.unsplash.com/photo-1494790108755-2616b25c96be?w=100&h=100&fit=crop&auto=format"} />
              <AvatarFallback>{profile?.firstName?.[0]}{profile?.lastName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h3>{profile?.firstName} {profile?.lastName}</h3>
                {profile?.verified && (
                  <Badge className="bg-green-100 text-green-800">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-sm">{profile?.email}</p>
              <p className="text-muted-foreground text-sm">
                {profile?.role === 'vendor' ? profile?.businessType || 'Vendor' : 'Client'} 
                {profile?.location && ` • ${profile.location}`}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate && navigate('profile-editor')}>
              Edit Profile
            </Button>
          </div>
        </Card>
      </div>

      <div className="p-6 space-y-6">
        {/* Settings Categories */}
        {settingsCategories.map((category) => (
          <Card key={category.title} className="p-6">
            <h2 className="mb-4">{category.title}</h2>
            <div className="space-y-4">
              {category.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p>{item.title}</p>
                        {item.badge && (
                          <Badge className="bg-blue-100 text-blue-800 text-xs">
                            {item.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                      {item.value && typeof item.value === 'string' && (
                        <p className="text-sm text-blue-600">{item.value}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    {item.toggle ? (
                      <Switch defaultChecked={item.value as boolean} />
                    ) : (
                      <Button variant="ghost" size="sm" onClick={item.action}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}

        {/* Support Section */}
        <Card className="p-6">
          <h2 className="mb-4">Support & Legal</h2>
          <div className="space-y-3">
            <Button variant="ghost" className="w-full justify-start" onClick={() => navigate && navigate('help')}>
              <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Help Center
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Contact Support
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Terms & Privacy Policy
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              About EventCraft
            </Button>
          </div>
        </Card>

        {/* App Info */}
        <Card className="p-6 text-center">
          <div className="mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3>EventCraft</h3>
            <p className="text-sm text-muted-foreground mb-4">Version 2.1.0</p>
          </div>
          <Button variant="destructive" className="w-full" onClick={handleSignOut}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </Button>
        </Card>
      </div>
    </div>
  );
}