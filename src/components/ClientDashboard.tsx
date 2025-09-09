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
import EventSwitcher from './EventSwitcher';

interface ClientDashboardProps {
  navigate: (page: string) => void;
}

interface BookingData {
  id: string;
  vendor: {
    name: string;
    businessName?: string;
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

interface Event {
  id: string;
  name: string;
  type: 'wedding' | 'birthday' | 'corporate' | 'anniversary' | 'graduation' | 'other';
  date: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  progress: number;
  budget: number;
  spent: number;
  guestCount: number;
  location: string;
  daysLeft: number;
}

export default function ClientDashboard({ navigate }: ClientDashboardProps) {
  const { user, profile, session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [currentEventId, setCurrentEventId] = useState<string>('1');
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);

  // Mock events data - replace with real API
  const mockEvents: Event[] = [
    {
      id: '1',
      name: `${profile?.firstName}'s Wedding`,
      type: 'wedding',
      date: '2024-08-15',
      status: 'planning',
      progress: 65,
      budget: 25000,
      spent: 8500,
      guestCount: 120,
      location: 'Napa Valley, CA',
      daysLeft: 45
    },
    {
      id: '2',
      name: 'Birthday Celebration',
      type: 'birthday',
      date: '2024-06-22',
      status: 'active',
      progress: 85,
      budget: 5000,
      spent: 3200,
      guestCount: 50,
      location: 'San Francisco, CA',
      daysLeft: 12
    }
  ];

  useEffect(() => {
    if (user && profile && session) {
      loadDashboardData();
    }
  }, [user, profile, session, currentEventId]);

  useEffect(() => {
    // Update current event when selection changes
    const event = mockEvents.find(e => e.id === currentEventId) || mockEvents[0];
    setCurrentEvent(event);
  }, [currentEventId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load bookings for current event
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
        // Filter bookings for current event
        const eventBookings = bookingsData.filter((booking: BookingData) => 
          booking.eventDate && currentEventId // In real app, filter by event ID
        );
        setBookings(eventBookings);
      }

    } catch (err) {
      console.error('Dashboard loading error:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleEventSelect = (eventId: string) => {
    setCurrentEventId(eventId);
  };

  const handleCreateEvent = () => {
    navigate('event-manager');
  };

  const quickActions = [
    { 
      id: 'moodboard', 
      title: 'Moodboard', 
      icon: '🎨',
      description: 'Visual planning'
    },
    { 
      id: 'tasks', 
      title: 'Tasks', 
      icon: '✅',
      description: 'To-do list'
    },
    { 
      id: 'guest-list', 
      title: 'Guest List', 
      icon: '👥',
      description: 'Manage RSVPs'
    },
    { 
      id: 'budget', 
      title: 'Budget', 
      icon: '💰',
      description: 'Track spending'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateProgress = () => {
    if (!currentEvent) return 0;
    return Math.min(100, Math.round((currentEvent.spent / currentEvent.budget) * 100));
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

  if (!currentEvent) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="mb-2">Welcome to EventCraft!</h1>
          <p className="text-muted-foreground mb-4">Create your first event to get started with planning</p>
          <Button onClick={handleCreateEvent}>
            Create Your First Event
          </Button>
        </Card>
      </div>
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
                <h1>Hi {profile?.firstName}!</h1>
                <p className="text-muted-foreground">Your event planning is {currentEvent.progress}% complete</p>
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

          {/* Event Switcher */}
          <div className="mb-6">
            <EventSwitcher
              currentEventId={currentEventId}
              onEventSelect={handleEventSelect}
              onCreateEvent={handleCreateEvent}
              userRole="client"
              variant="compact"
            />
          </div>

          {/* Event Overview */}
          <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="mb-2">{currentEvent.name}</h2>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{new Date(currentEvent.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{currentEvent.location}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl text-purple-600">{currentEvent.daysLeft}</div>
                <div className="text-sm text-muted-foreground">days left</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-white rounded-lg">
                <p className="text-lg">{currentEvent.guestCount}</p>
                <p className="text-sm text-muted-foreground">Guests</p>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <p className="text-lg">{currentEvent.progress}%</p>
                <p className="text-sm text-muted-foreground">Complete</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Budget Progress</span>
                <span>${currentEvent.spent.toLocaleString()} / ${currentEvent.budget.toLocaleString()}</span>
              </div>
              <Progress value={(currentEvent.spent / currentEvent.budget) * 100} className="h-2" />
            </div>
          </Card>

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

          {/* Event Management Section */}
          <Card className="p-4 bg-blue-50 border-blue-200 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3>Event Manager</h3>
                  <p className="text-sm text-muted-foreground">Manage all your events in one place</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('event-manager')}
              >
                Manage Events
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Your Vendors */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2>Your Vendors</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('services')}>
              Find More
            </Button>
          </div>
          <div className="space-y-3">
            {bookings.length > 0 ? bookings.map((booking) => (
              <Card key={booking.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3">
                  <Avatar 
                    className="w-12 h-12 cursor-pointer" 
                    onClick={() => navigate('vendor-profile')}
                  >
                    <AvatarImage src={booking.vendor?.avatar} />
                    <AvatarFallback>{booking.vendor?.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 
                        className="cursor-pointer hover:text-blue-600"
                        onClick={() => navigate('vendor-profile')}
                      >
                        {booking.vendor?.businessName || booking.vendor?.name}
                      </h3>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                      <span>{booking.service?.category} • ${booking.budget?.toLocaleString()}</span>
                    </div>
                    <div className="mb-2 p-2 bg-blue-50 rounded text-sm">
                      <strong>Event Date:</strong> {new Date(booking.eventDate).toLocaleDateString()}
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-xs"
                        onClick={() => navigate('chat')}
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        Message
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-xs"
                        onClick={() => navigate('vendor-profile')}
                      >
                        View Profile
                      </Button>
                      {booking.status === 'completed' && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-xs"
                          onClick={() => navigate('write-review')}
                        >
                          Review
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )) : (
              <Card className="p-6 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="mb-2">No vendors yet</h3>
                <p className="text-muted-foreground mb-4">Start browsing vendors to plan your perfect event!</p>
                <Button onClick={() => navigate('services')}>Browse Vendors</Button>
              </Card>
            )}
          </div>
        </div>

        {/* Event Planning Progress */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h2>Event Planning Progress</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('tasks')}>
              View Tasks
            </Button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm">Set budget and date</span>
              </div>
              <Badge className="bg-green-100 text-green-800">Complete</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm">Book main vendors</span>
              </div>
              <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-white rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm">Send invitations</span>
              </div>
              <Badge className="bg-gray-100 text-gray-800">Pending</Badge>
            </div>
          </div>
        </Card>

        {/* Inspiration */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h2>Event Inspiration</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('moodboard')}>
              View Moodboard
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-square bg-white rounded-lg overflow-hidden">
                <ImageWithFallback
                  src={`https://images.unsplash.com/photo-${i === 1 ? '1519225421980-715cb0215aed' : i === 2 ? '1465495976277-4387d4b0e4a6' : '1520854221256-17451cc331bf'}?w=200&h=200&fit=crop&auto=format`}
                  alt={`Inspiration ${i}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}