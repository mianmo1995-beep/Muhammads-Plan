import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Progress } from './ui/progress';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAuth } from '../utils/supabase/auth-context';
import { supabase } from '../utils/supabase/client';
import LoadingStates from './LoadingStates';
import ErrorStates from './ErrorStates';

interface VendorDashboardProps {
  navigate: (page: string) => void;
}

interface BookingData {
  id: string;
  client: {
    name: string;
    avatar?: string;
    email: string;
  };
  service: {
    title: string;
    category: string;
  };
  eventDate: string;
  status: string;
  budget: number;
}

interface AnalyticsData {
  totalBookings: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  conversionRate: number;
  confirmedBookings: number;
}

export default function VendorDashboard({ navigate }: VendorDashboardProps) {
  const { user, profile, session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentBookings, setRecentBookings] = useState<BookingData[]>([]);

  useEffect(() => {
    if (user && profile && session) {
      loadDashboardData();
    }
  }, [user, profile, session]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load analytics data
      const analyticsResponse = await fetch(
        `https://${supabase.supabaseUrl.split('//')[1]}/functions/v1/make-server-7e25cd44/analytics/vendor/${user?.id}`,
        {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json();
        setAnalytics(analyticsData);
      }

      // Load recent bookings
      const bookingsResponse = await fetch(
        `https://${supabase.supabaseUrl.split('//')[1]}/functions/v1/make-server-7e25cd44/bookings`,
        {
          headers: {
            'Authorization': `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json();
        setRecentBookings(bookingsData.slice(0, 3)); // Show latest 3
      }

    } catch (err) {
      console.error('Dashboard loading error:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { 
      id: 'calendar', 
      title: 'Calendar', 
      icon: '📅',
      description: 'View schedule'
    },
    { 
      id: 'service-creation', 
      title: 'Services', 
      icon: '⚙️',
      description: 'Create & manage'
    },
    { 
      id: 'portfolio', 
      title: 'Portfolio', 
      icon: '📸',
      description: 'Update work'
    },
    { 
      id: 'payment', 
      title: 'Earnings', 
      icon: '💰',
      description: 'Track income'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <LoadingStates type="dashboard" />;
  }

  if (error) {
    return (
      <ErrorStates
        type="loadError"
        navigate={navigate}
        action={loadDashboardData}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src={profile?.avatar} />
                <AvatarFallback>{profile?.firstName?.[0]}{profile?.lastName?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h1>Welcome back, {profile?.firstName}!</h1>
                <p className="text-muted-foreground">Here's your business overview</p>
              </div>
            </div>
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
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Bookings</p>
                  <p className="text-2xl">{analytics?.totalBookings || 0}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4m0 0a3 3 0 11-6 0m6 0v7a3 3 0 11-6 0v-7" />
                  </svg>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
                  <p className="text-2xl">${analytics?.totalRevenue?.toLocaleString() || 0}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Average Rating</p>
                  <div className="flex items-center space-x-1">
                    <span className="text-2xl">{analytics?.averageRating || 0}</span>
                    <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </div>
                </div>
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversion Rate</p>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{analytics?.conversionRate || 0}%</span>
                    <Progress value={analytics?.conversionRate || 0} className="h-2 w-8" />
                  </div>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {quickActions.map((action) => (
              <Card 
                key={action.id} 
                className="p-3 text-center cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(action.id)}
              >
                <div className="text-2xl mb-1">{action.icon}</div>
                <h4 className="text-sm mb-1">{action.title}</h4>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Recent Bookings */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2>Recent Bookings</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('booking')}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {recentBookings.length > 0 ? recentBookings.map((booking) => (
              <Card key={booking.id} className="p-4">
                <div className="flex items-start space-x-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={booking.client?.avatar} />
                    <AvatarFallback>{booking.client?.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="mb-1">{booking.client?.name}</h3>
                        <p className="text-sm text-muted-foreground">{booking.service?.title}</p>
                      </div>
                      <div className="text-right">
                        <p className="">${booking.budget?.toLocaleString()}</p>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{new Date(booking.eventDate).toLocaleDateString()}</span>
                      <Button size="sm" variant="ghost" onClick={() => navigate('chat')}>
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        Message
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )) : (
              <Card className="p-6 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4m0 0a3 3 0 11-6 0m6 0v7a3 3 0 11-6 0v-7" />
                  </svg>
                </div>
                <h3 className="mb-2">No bookings yet</h3>
                <p className="text-muted-foreground mb-4">Start promoting your services to get your first booking!</p>
                <Button onClick={() => navigate('services')}>View Services</Button>
              </Card>
            )}
          </div>
        </div>

        {/* Performance Insights */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="mb-2">Performance Insights</h3>
              <p className="text-sm text-muted-foreground mb-3">
                {analytics?.totalBookings && analytics.totalBookings > 0 
                  ? `You have ${analytics.totalBookings} total bookings with a ${analytics.averageRating}/5.0 rating!`
                  : 'Complete your profile and add services to start getting bookings.'
                }
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-white rounded-lg">
                  <p className="text-lg">{analytics?.confirmedBookings || 0}</p>
                  <p className="text-xs text-muted-foreground">Confirmed Bookings</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <p className="text-lg">{analytics?.totalReviews || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Reviews</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}