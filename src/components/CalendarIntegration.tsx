import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Calendar } from './ui/calendar';

interface CalendarIntegrationProps {
  navigate: (page: string) => void;
  userRole: 'vendor' | 'client' | 'admin';
}

export default function CalendarIntegration({ navigate, userRole }: CalendarIntegrationProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [connectedServices, setConnectedServices] = useState({
    google: false,
    outlook: false,
    apple: false
  });

  const [syncSettings, setSyncSettings] = useState({
    autoSync: true,
    syncBookings: true,
    syncMeetings: true,
    syncReminders: true,
    twoWaySync: false
  });

  const events = [
    {
      id: 1,
      title: 'Wedding Photography - Sarah & Michael',
      type: 'booking',
      date: '2024-08-15',
      time: '14:00',
      duration: '6 hours',
      status: 'confirmed',
      client: 'Sarah Johnson',
      location: 'Sunset Gardens, Napa Valley',
      amount: 3500,
      color: 'bg-blue-500'
    },
    {
      id: 2,
      title: 'Client Consultation - Emma Davis',
      type: 'meeting',
      date: '2024-08-08',
      time: '10:00',
      duration: '1 hour',
      status: 'confirmed',
      client: 'Emma Davis',
      location: 'Video Call',
      amount: 0,
      color: 'bg-green-500'
    },
    {
      id: 3,
      title: 'Engagement Session - Mike & Jessica',
      type: 'booking',
      date: '2024-08-22',
      time: '16:00',
      duration: '2 hours',
      status: 'pending',
      client: 'Mike Rodriguez',
      location: 'Golden Gate Park',
      amount: 1500,
      color: 'bg-yellow-500'
    },
    {
      id: 4,
      title: 'Equipment Setup & Testing',
      type: 'personal',
      date: '2024-08-14',
      time: '09:00',
      duration: '2 hours',
      status: 'scheduled',
      location: 'Studio',
      color: 'bg-purple-500'
    }
  ];

  const upcomingEvents = events
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const todayEvents = events.filter(event => 
    new Date(event.date).toDateString() === new Date().toDateString()
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleConnectService = (service: 'google' | 'outlook' | 'apple') => {
    // In real app, this would open OAuth flow
    console.log(`Connecting to ${service}...`);
    setConnectedServices(prev => ({ ...prev, [service]: !prev[service] }));
  };

  const handleSyncNow = () => {
    // In real app, this would trigger sync
    console.log('Syncing calendar...');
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
              onClick={() => navigate(userRole === 'vendor' ? 'vendor-dashboard' : 'client-dashboard')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Button>
            <h1>Calendar & Schedule</h1>
            <p className="text-muted-foreground">Manage your events and sync with external calendars</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleSyncNow}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Sync Now
            </Button>
            <Button onClick={() => navigate('booking')}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Event
            </Button>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {(['month', 'week', 'day'] as const).map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode(mode)}
              className="capitalize"
            >
              {mode}
            </Button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Calendar Integration Services */}
        <Card className="p-6">
          <h2 className="mb-4">Connected Services</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </div>
                <div>
                  <Label>Google Calendar</Label>
                  <p className="text-sm text-muted-foreground">Sync with your Google Calendar</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {connectedServices.google && (
                  <Badge className="bg-green-100 text-green-800">Connected</Badge>
                )}
                <Button
                  variant={connectedServices.google ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => handleConnectService('google')}
                >
                  {connectedServices.google ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7.75 12.65C7.75 15.1 9.65 17 12.1 17s4.35-1.9 4.35-4.35V6.25C16.45 3.8 14.55 1.9 12.1 1.9S7.75 3.8 7.75 6.25v6.4zM12.1 0C15.9 0 19 3.1 19 6.9v5.05c0 3.8-3.1 6.9-6.9 6.9s-6.9-3.1-6.9-6.9V6.9C5.2 3.1 8.3 0 12.1 0z"/>
                    <path d="M2.05 10.55h1.9c.55 0 1-.45 1-1s-.45-1-1-1h-1.9c-.55 0-1 .45-1 1s.45 1 1 1zm17.9 0h1.9c.55 0 1-.45 1-1s-.45-1-1-1h-1.9c-.55 0-1 .45-1 1s.45 1 1 1z"/>
                  </svg>
                </div>
                <div>
                  <Label>Microsoft Outlook</Label>
                  <p className="text-sm text-muted-foreground">Sync with Outlook Calendar</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {connectedServices.outlook && (
                  <Badge className="bg-green-100 text-green-800">Connected</Badge>
                )}
                <Button
                  variant={connectedServices.outlook ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => handleConnectService('outlook')}
                >
                  {connectedServices.outlook ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <Label>Apple Calendar</Label>
                  <p className="text-sm text-muted-foreground">Sync with iCloud Calendar</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {connectedServices.apple && (
                  <Badge className="bg-green-100 text-green-800">Connected</Badge>
                )}
                <Button
                  variant={connectedServices.apple ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => handleConnectService('apple')}
                >
                  {connectedServices.apple ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Sync Settings */}
        <Card className="p-6">
          <h2 className="mb-4">Sync Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Auto Sync</Label>
                <p className="text-sm text-muted-foreground">Automatically sync changes</p>
              </div>
              <Switch
                checked={syncSettings.autoSync}
                onCheckedChange={(checked) => 
                  setSyncSettings(prev => ({ ...prev, autoSync: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Sync Bookings</Label>
                <p className="text-sm text-muted-foreground">Include confirmed bookings</p>
              </div>
              <Switch
                checked={syncSettings.syncBookings}
                onCheckedChange={(checked) => 
                  setSyncSettings(prev => ({ ...prev, syncBookings: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Sync Meetings</Label>
                <p className="text-sm text-muted-foreground">Include consultations and calls</p>
              </div>
              <Switch
                checked={syncSettings.syncMeetings}
                onCheckedChange={(checked) => 
                  setSyncSettings(prev => ({ ...prev, syncMeetings: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Sync Reminders</Label>
                <p className="text-sm text-muted-foreground">Include task reminders</p>
              </div>
              <Switch
                checked={syncSettings.syncReminders}
                onCheckedChange={(checked) => 
                  setSyncSettings(prev => ({ ...prev, syncReminders: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Two-way Sync</Label>
                <p className="text-sm text-muted-foreground">Sync external calendar changes back</p>
              </div>
              <Switch
                checked={syncSettings.twoWaySync}
                onCheckedChange={(checked) => 
                  setSyncSettings(prev => ({ ...prev, twoWaySync: checked }))
                }
              />
            </div>
          </div>
        </Card>

        {/* Today's Events */}
        {todayEvents.length > 0 && (
          <Card className="p-6">
            <h2 className="mb-4">Today's Schedule</h2>
            <div className="space-y-3">
              {todayEvents.map((event) => (
                <div key={event.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-3 h-3 rounded-full ${event.color}`}></div>
                  <div className="flex-1">
                    <h4 className="text-sm">{event.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {event.time} • {event.duration} • {event.location}
                    </p>
                  </div>
                  <Badge className={getStatusColor(event.status)}>
                    {event.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Calendar View */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b">
            <h2>Calendar View</h2>
          </div>
          {viewMode === 'month' && (
            <div className="p-6">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="w-full"
              />
            </div>
          )}
          {viewMode === 'week' && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3>Week View</h3>
                <p className="text-sm text-muted-foreground">Week of {selectedDate.toLocaleDateString()}</p>
              </div>
              <div className="grid grid-cols-7 gap-2 text-center text-sm">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
                  <div key={day} className="p-2 border rounded">
                    <div className="font-medium">{day}</div>
                    <div className="text-xs text-muted-foreground">{index + 1}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {viewMode === 'day' && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3>Day View</h3>
                <p className="text-sm text-muted-foreground">{selectedDate.toLocaleDateString()}</p>
              </div>
              <div className="space-y-2">
                {Array.from({ length: 12 }, (_, i) => (
                  <div key={i} className="flex items-center border-b py-2">
                    <div className="w-16 text-sm text-muted-foreground">
                      {(i + 8).toString().padStart(2, '0')}:00
                    </div>
                    <div className="flex-1 ml-4 h-8 border-l pl-4">
                      {/* Events would be rendered here */}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Upcoming Events */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2>Upcoming Events</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('booking')}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <div className={`w-3 h-3 rounded-full ${event.color}`}></div>
                <div className="flex-1">
                  <h4 className="text-sm">{event.title}</h4>
                  <p className="text-xs text-muted-foreground">
                    {event.date} • {event.time} • {event.duration}
                  </p>
                  <p className="text-xs text-muted-foreground">{event.location}</p>
                </div>
                <div className="text-right">
                  {event.amount > 0 && (
                    <p className="text-sm">${event.amount.toLocaleString()}</p>
                  )}
                  <Badge className={getStatusColor(event.status)}>
                    {event.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}