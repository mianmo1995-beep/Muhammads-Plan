import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Calendar } from './ui/calendar';
import { sampleEvents, samplePackages, eventTypes, Event, ServicePackage } from '../utils/sample-data';

interface EventManagerProps {
  navigate: (page: string) => void;
  userRole: 'vendor' | 'client' | 'admin';
}

export default function EventManager({ navigate, userRole }: EventManagerProps) {
  const [events, setEvents] = useState<Event[]>(sampleEvents);
  const [currentEvent, setCurrentEvent] = useState<Event | null>(events[0]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    type: '',
    date: new Date(),
    budget: 5000,
    guests: 50,
    location: '',
    description: ''
  });

  const createNewEvent = () => {
    if (!formData.title.trim()) return;

    const newEvent: Event = {
      id: `event-${Date.now()}`,
      title: formData.title,
      type: formData.type,
      date: formData.date,
      budget: formData.budget,
      guests: formData.guests,
      location: formData.location,
      description: formData.description,
      status: 'draft',
      vendors: [],
      tasks: [],
      progress: 5
    };

    setEvents(prev => [...prev, newEvent]);
    setCurrentEvent(newEvent);
    setShowCreateForm(false);
    setFormData({
      title: '',
      type: '',
      date: new Date(),
      budget: 5000,
      guests: 50,
      location: '',
      description: ''
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'planning': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (showCreateForm) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h1>Create New Event</h1>
            <Button variant="outline" onClick={() => setShowCreateForm(false)}>
              Cancel
            </Button>
          </div>
        </div>

        <div className="p-6">
          <Card className="p-6">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Event Title</label>
                <Input
                  placeholder="Enter event title..."
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Event Type</label>
                  <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <Input
                    placeholder="Event location..."
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Budget</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.budget}
                    onChange={(e) => setFormData(prev => ({ ...prev, budget: parseInt(e.target.value) || 0 }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Guest Count</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.guests}
                    onChange={(e) => setFormData(prev => ({ ...prev, guests: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  placeholder="Event description..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                />
              </div>

              <div className="flex space-x-3">
                <Button onClick={createNewEvent} className="flex-1 clkdit-button-gradient">
                  Create Event
                </Button>
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!currentEvent) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h1>Event Manager</h1>
            <Button className="clkdit-button-gradient" onClick={() => setShowCreateForm(true)}>
              Create Event
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">No events yet</h3>
            <p className="text-muted-foreground mb-4">Create your first event to get started</p>
            <Button className="clkdit-button-gradient" onClick={() => setShowCreateForm(true)}>
              Create Event
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1>{currentEvent.title}</h1>
            <p className="text-muted-foreground">
              {currentEvent.type} • {currentEvent.guests} guests • {formatCurrency(currentEvent.budget)}
            </p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => setShowCreateForm(true)}>
              New Event
            </Button>
            <Badge className={getStatusColor(currentEvent.status)}>
              {currentEvent.status}
            </Badge>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Event Progress</span>
            <span className="text-sm text-muted-foreground">{currentEvent.progress}%</span>
          </div>
          <Progress value={currentEvent.progress} className="h-2" />
        </div>
      </div>

      {/* Tabs */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="vendors">Vendors</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="budget">Budget</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Event Details */}
            <Card className="p-6">
              <h3 className="font-medium mb-4">Event Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Date:</span>
                  <p>{currentEvent.date.toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Location:</span>
                  <p>{currentEvent.location}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Guests:</span>
                  <p>{currentEvent.guests}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Budget:</span>
                  <p>{formatCurrency(currentEvent.budget)}</p>
                </div>
              </div>
              {currentEvent.description && (
                <div className="mt-4">
                  <span className="text-muted-foreground">Description:</span>
                  <p className="mt-1">{currentEvent.description}</p>
                </div>
              )}
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('services')}>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <h4 className="font-medium mb-1">Find Vendors</h4>
                  <p className="text-sm text-muted-foreground">Browse and book services</p>
                </div>
              </Card>

              <Card className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('moodboard')}>
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h4 className="font-medium mb-1">Create Moodboard</h4>
                  <p className="text-sm text-muted-foreground">Visualize your style</p>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="vendors" className="space-y-4">
            {currentEvent.vendors.length > 0 ? (
              currentEvent.vendors.map((vendor) => (
                <Card key={vendor.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{vendor.vendorName}</h4>
                      <p className="text-sm text-muted-foreground">{vendor.category} • {vendor.packageName}</p>
                      <p className="text-sm font-medium mt-1">{formatCurrency(vendor.price)}</p>
                    </div>
                    <Badge className={getStatusColor(vendor.status)}>
                      {vendor.status}
                    </Badge>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No vendors booked yet</p>
                <Button onClick={() => navigate('services')}>Find Vendors</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="tasks" className="space-y-4">
            {currentEvent.tasks.length > 0 ? (
              currentEvent.tasks.map((task) => (
                <Card key={task.id} className="p-4">
                  <div className="flex items-center space-x-3">
                    <input type="checkbox" checked={task.completed} className="rounded" />
                    <div className="flex-1">
                      <h4 className="font-medium">{task.title}</h4>
                      <p className="text-sm text-muted-foreground">{task.category}</p>
                    </div>
                    <Badge variant={task.priority === 'high' ? 'destructive' : 'outline'}>
                      {task.priority}
                    </Badge>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No tasks created yet</p>
                <Button onClick={() => navigate('tasks')}>Manage Tasks</Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="budget" className="space-y-4">
            <Card className="p-6">
              <h3 className="font-medium mb-4">Budget Overview</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Total Budget</span>
                  <span className="font-medium">{formatCurrency(currentEvent.budget)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Spent</span>
                  <span className="font-medium">
                    {formatCurrency(currentEvent.vendors.reduce((sum, v) => sum + v.price, 0))}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Remaining</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(currentEvent.budget - currentEvent.vendors.reduce((sum, v) => sum + v.price, 0))}
                  </span>
                </div>
              </div>
              <Button className="w-full mt-4" onClick={() => navigate('budget')}>
                Manage Budget
              </Button>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}