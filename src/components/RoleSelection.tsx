import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface RoleSelectionProps {
  onRoleSelect: (role: 'vendor' | 'client' | 'admin') => void;
}

export default function RoleSelection({ onRoleSelect }: RoleSelectionProps) {
  const roles = [
    {
      id: 'vendor',
      title: "I'm a Vendor",
      subtitle: 'Offer event services',
      description: 'Share your expertise and grow your business by connecting with clients who need your services.',
      features: [
        'Create detailed service listings',
        'Manage bookings & calendar',
        'Track earnings & payments',
        'Build client relationships',
        'Showcase your portfolio'
      ],
      icon: (
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      gradient: 'from-blue-500 to-purple-600',
      popular: true
    },
    {
      id: 'client',
      title: "I'm Planning an Event",
      subtitle: 'Find perfect vendors',
      description: 'Discover and book trusted vendors for your special events. From weddings to corporate gatherings.',
      features: [
        'Browse verified vendors',
        'Create inspiration moodboards',
        'Manage event timeline',
        'Secure milestone payments',
        'Chat with vendors directly'
      ],
      icon: (
        <svg className="w-8 h-8 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      gradient: 'from-pink-500 to-red-500',
      popular: false
    },
    {
      id: 'admin',
      title: "I'm an Administrator",
      subtitle: 'Manage the platform',
      description: 'Oversee platform operations, manage users, monitor transactions, and ensure quality standards.',
      features: [
        'User & vendor management',
        'Platform analytics',
        'Content moderation',
        'Support ticket handling',
        'System configuration'
      ],
      icon: (
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      gradient: 'from-green-500 to-blue-500',
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex flex-col">
      {/* Header */}
      <div className="text-center mb-8 mt-8">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h1 className="mb-2">Welcome to EventCraft</h1>
        <p className="text-muted-foreground">Choose how you'd like to get started</p>
      </div>

      {/* Role Cards */}
      <div className="space-y-4 flex-1">
        {roles.map((role) => (
          <Card 
            key={role.id} 
            className="relative overflow-hidden border-2 hover:border-gray-300 transition-all duration-200 cursor-pointer"
            onClick={() => onRoleSelect(role.id as 'vendor' | 'client' | 'admin')}
          >
            {role.popular && (
              <div className="absolute top-4 right-4 z-10">
                <Badge className="bg-yellow-100 text-yellow-800">Popular</Badge>
              </div>
            )}
            
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start space-x-4 mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${role.gradient} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  {role.icon}
                </div>
                <div className="flex-1">
                  <h3 className="mb-1">{role.title}</h3>
                  <p className="text-muted-foreground">{role.subtitle}</p>
                </div>
              </div>

              {/* Description */}
              <p className="text-muted-foreground mb-4 leading-relaxed">
                {role.description}
              </p>

              {/* Features */}
              <div className="space-y-2 mb-6">
                {role.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <Button 
                className={`w-full bg-gradient-to-r ${role.gradient} text-white hover:opacity-90 transition-opacity`}
              >
                Get Started as {role.id === 'vendor' ? 'Vendor' : role.id === 'client' ? 'Client' : 'Administrator'}
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Footer */}
      <div className="text-center mt-6 pt-6 border-t border-gray-200">
        <p className="text-sm text-muted-foreground mb-2">
          Already have an account?
        </p>
        <Button variant="outline" className="w-full">
          Sign In
        </Button>
      </div>
    </div>
  );
}