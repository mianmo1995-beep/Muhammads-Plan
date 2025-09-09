import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Separator } from './ui/separator';

interface Event {
  id: string;
  name: string;
  type: 'wedding' | 'birthday' | 'corporate' | 'anniversary' | 'graduation' | 'other';
  date: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  progress: number;
  budget: number;
  guestCount: number;
  image?: string;
  location?: string;
  vendorCount?: number;
  taskCount?: number;
  completedTasks?: number;
}

interface EventSwitcherProps {
  currentEventId?: string;
  onEventSelect: (eventId: string) => void;
  onCreateEvent: () => void;
  userRole: 'client' | 'vendor' | 'admin';
  variant?: 'dropdown' | 'full' | 'compact';
}

export default function EventSwitcher({ 
  currentEventId, 
  onEventSelect, 
  onCreateEvent, 
  userRole,
  variant = 'dropdown'
}: EventSwitcherProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - replace with real API calls
  useEffect(() => {
    const mockEvents: Event[] = [
      {
        id: '1',
        name: 'Sarah & Mike\'s Wedding',
        type: 'wedding',
        date: '2024-06-15',
        status: 'planning',
        progress: 65,
        budget: 25000,
        guestCount: 120,
        location: 'Napa Valley, CA',
        vendorCount: 8,
        taskCount: 45,
        completedTasks: 29,
        image: 'https://images.unsplash.com/photo-1519167758481-83f29c1fe8af?w=100&h=100&fit=crop&auto=format'
      },
      {
        id: '2',
        name: 'Emma\'s 30th Birthday',
        type: 'birthday',
        date: '2024-03-22',
        status: 'active',
        progress: 85,
        budget: 5000,
        guestCount: 50,
        location: 'San Francisco, CA',
        vendorCount: 4,
        taskCount: 20,
        completedTasks: 17,
        image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=100&h=100&fit=crop&auto=format'
      },
      {
        id: '3',
        name: 'Corporate Retreat 2024',
        type: 'corporate',
        date: '2024-04-10',
        status: 'planning',
        progress: 30,
        budget: 15000,
        guestCount: 80,
        location: 'Lake Tahoe, CA',
        vendorCount: 6,
        taskCount: 35,
        completedTasks: 11
      }
    ];

    setTimeout(() => {
      setEvents(mockEvents);
      setLoading(false);
    }, 500);
  }, []);

  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  const getEventIcon = (type: Event['type']) => {
    const icons = {
      wedding: '💒',
      birthday: '🎂',
      corporate: '🏢',
      anniversary: '❤️',
      graduation: '🎓',
      other: '🎉'
    };
    return icons[type];
  };

  const getStatusColor = (status: Event['status']) => {
    const colors = {
      planning: 'bg-blue-100 text-blue-800',
      active: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const daysUntilEvent = (dateString: string) => {
    const eventDate = new Date(dateString);
    const today = new Date();
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center space-x-2">
        <span className="text-sm text-muted-foreground">Event:</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8">
              {currentEvent ? (
                <span className="flex items-center space-x-2">
                  <span>{getEventIcon(currentEvent.type)}</span>
                  <span className="truncate max-w-32">{currentEvent.name}</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              ) : (
                'Select Event'
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-2">
            <div className="space-y-1">
              {events.map((event) => (
                <Button
                  key={event.id}
                  variant={event.id === currentEventId ? 'default' : 'ghost'}
                  size="sm"
                  className="w-full justify-start h-auto p-2"
                  onClick={() => onEventSelect(event.id)}
                >
                  <div className="flex items-center space-x-2 w-full">
                    <span>{getEventIcon(event.type)}</span>
                    <div className="flex-1 text-left">
                      <div className="truncate">{event.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(event.date)}
                      </div>
                    </div>
                  </div>
                </Button>
              ))}
              <Separator className="my-2" />
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-center"
                onClick={onCreateEvent}
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Event
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2>Your Events</h2>
          <Button onClick={onCreateEvent} size="sm">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Event
          </Button>
        </div>

        {/* Event Cards */}
        <div className="space-y-3">
          {events.map((event) => {
            const isActive = event.id === currentEventId;
            const daysLeft = daysUntilEvent(event.date);
            
            return (
              <Card 
                key={event.id} 
                className={`p-4 cursor-pointer transition-all ${
                  isActive ? 'ring-2 ring-primary bg-primary/5' : 'hover:shadow-md'
                }`}
                onClick={() => onEventSelect(event.id)}
              >
                <div className="flex items-start space-x-3">
                  {/* Event Image/Icon */}
                  <div className="flex-shrink-0">
                    {event.image ? (
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={event.image} />
                        <AvatarFallback>{getEventIcon(event.type)}</AvatarFallback>
                      </Avatar>
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-xl">
                        {getEventIcon(event.type)}
                      </div>
                    )}
                  </div>

                  {/* Event Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate">{event.name}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className={getStatusColor(event.status)}>
                            {event.status}
                          </Badge>
                          {daysLeft > 0 && (
                            <span className="text-xs text-muted-foreground">
                              {daysLeft} days left
                            </span>
                          )}
                        </div>
                      </div>
                      {isActive && (
                        <div className="flex-shrink-0">
                          <Badge variant="default" className="bg-primary">
                            Current
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Event Stats */}
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground mb-3">
                      <div className="flex items-center space-x-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{formatDate(event.date)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span>{event.guestCount} guests</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>${event.budget.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span>{event.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${event.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Quick Stats */}
                    {event.taskCount && (
                      <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
                        <span>Tasks: {event.completedTasks}/{event.taskCount}</span>
                        {event.vendorCount && (
                          <span>Vendors: {event.vendorCount}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {events.length === 0 && (
          <Card className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="mb-2">No Events Yet</h3>
            <p className="text-muted-foreground mb-4">Create your first event to get started with planning</p>
            <Button onClick={onCreateEvent}>
              Create Your First Event
            </Button>
          </Card>
        )}
      </div>
    );
  }

  // Default dropdown variant
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          {currentEvent ? (
            <div className="flex items-center space-x-2">
              <span>{getEventIcon(currentEvent.type)}</span>
              <span className="truncate">{currentEvent.name}</span>
            </div>
          ) : (
            'Select an event'
          )}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="p-4 border-b">
          <h4>Switch Event</h4>
          <p className="text-sm text-muted-foreground">Select an event to manage</p>
        </div>
        <div className="max-h-64 overflow-y-auto">
          {events.map((event) => {
            const isActive = event.id === currentEventId;
            const daysLeft = daysUntilEvent(event.date);
            
            return (
              <div
                key={event.id}
                className={`p-3 cursor-pointer hover:bg-gray-50 border-b last:border-b-0 ${
                  isActive ? 'bg-primary/5' : ''
                }`}
                onClick={() => onEventSelect(event.id)}
              >
                <div className="flex items-center space-x-3">
                  <div className="text-xl">{getEventIcon(event.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="truncate">{event.name}</h4>
                      {isActive && (
                        <Badge variant="default" className="bg-primary text-xs">
                          Current
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline" className={`text-xs ${getStatusColor(event.status)}`}>
                        {event.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(event.date)}
                      </span>
                      {daysLeft > 0 && (
                        <span className="text-xs text-muted-foreground">
                          • {daysLeft}d left
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-3 mt-1 text-xs text-muted-foreground">
                      <span>{event.guestCount} guests</span>
                      <span>•</span>
                      <span>{event.progress}% complete</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="p-3 border-t bg-gray-50">
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full"
            onClick={onCreateEvent}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Event
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}