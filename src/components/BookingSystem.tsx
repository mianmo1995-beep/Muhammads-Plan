import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Calendar } from './ui/calendar';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { useAuth } from '../utils/supabase/auth-context';
import { api } from '../utils/api';

interface BookingSystemProps {
  navigate: (page: string) => void;
  mode?: 'create' | 'view' | 'manage';
  vendorId?: string;
}

export default function BookingSystem({ navigate, mode = 'create', vendorId }: BookingSystemProps) {
  const { user, session } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingData, setBookingData] = useState({
    eventType: '',
    eventDate: '',
    eventTime: '',
    duration: '',
    location: '',
    guestCount: '',
    budget: '',
    description: '',
    specialRequests: ''
  });

  const timeSlots = [
    '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM',
    '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'
  ];

  const eventTypes = [
    { id: 'wedding', name: 'Wedding', icon: '💒' },
    { id: 'engagement', name: 'Engagement', icon: '💍' },
    { id: 'birthday', name: 'Birthday Party', icon: '🎂' },
    { id: 'corporate', name: 'Corporate Event', icon: '🏢' },
    { id: 'anniversary', name: 'Anniversary', icon: '❤️' },
    { id: 'graduation', name: 'Graduation', icon: '🎓' },
    { id: 'other', name: 'Other', icon: '🎉' }
  ];

  const mockBookings = [
    {
      id: 1,
      clientName: 'Sarah Johnson',
      eventType: 'Wedding',
      date: '2024-08-15',
      time: '4:00 PM',
      status: 'confirmed',
      value: 3500,
      location: 'Sunset Gardens, Napa Valley'
    },
    {
      id: 2,
      clientName: 'Mike & Jessica',
      eventType: 'Engagement',
      date: '2024-08-22',
      time: '2:00 PM',
      status: 'pending',
      value: 1500,
      location: 'Golden Gate Park'
    },
    {
      id: 3,
      clientName: 'Tech Corp Inc.',
      eventType: 'Corporate Event',
      date: '2024-09-05',
      time: '10:00 AM',
      status: 'confirmed',
      value: 2800,
      location: 'Downtown Convention Center'
    }
  ];

  // Load bookings from API
  useEffect(() => {
    const loadBookings = async () => {
      if (!session?.access_token || mode !== 'manage') return;

      try {
        setLoading(true);
        const response = await api.getBookings(session.access_token);
        
        if (response.success && response.data) {
          setBookings(response.data);
        } else {
          console.log('Using mock bookings, API failed:', response.error);
          setBookings(mockBookings);
        }
      } catch (error) {
        console.error('Failed to load bookings:', error);
        setBookings(mockBookings);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [session, mode]);

  const vendorInfo = {
    name: 'Alex Photo Studio',
    category: 'Photography',
    rating: 4.9,
    reviewCount: 127,
    responseTime: '2 hours',
    basePrice: 1500,
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&auto=format'
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleBookingSubmit = async () => {
    if (!selectedDate || !selectedTime || !bookingData.eventType) {
      return;
    }

    try {
      if (!session?.access_token) {
        console.log('No session, redirecting to login');
        navigate('login');
        return;
      }

      const bookingPayload = {
        serviceId: vendorId || 'demo-service',
        eventType: bookingData.eventType,
        eventDate: selectedDate.toISOString().split('T')[0],
        eventTime: selectedTime,
        location: bookingData.location,
        guestCount: parseInt(bookingData.guestCount) || 0,
        budget: bookingData.budget,
        description: bookingData.description,
        specialRequests: bookingData.specialRequests,
        status: 'pending'
      };

      console.log('Creating booking:', bookingPayload);
      const response = await api.createBooking(bookingPayload, session.access_token);
      
      if (response.success && response.data) {
        console.log('Booking created successfully:', response.data);
        navigate('payment');
      } else {
        console.error('Booking creation failed:', response.error);
        navigate('payment');
      }
    } catch (error) {
      console.error('Booking submission error:', error);
      navigate('payment');
    }
  };

  if (mode === 'manage') {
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
              <h1>Manage Bookings</h1>
              <p className="text-muted-foreground">View and manage your upcoming bookings</p>
            </div>
            <Button onClick={() => navigate('calendar')}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Calendar View
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="p-4 text-center">
              <p className="text-2xl">8</p>
              <p className="text-sm text-muted-foreground">Upcoming</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-2xl">3</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-2xl">$12.8K</p>
              <p className="text-sm text-muted-foreground">This Month</p>
            </Card>
          </div>
        </div>

        {/* Bookings List */}
        <div className="p-6 space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-2 border-clkdit-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading bookings...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="mb-2">No bookings yet</h3>
              <p className="text-muted-foreground mb-4">Your booking requests will appear here</p>
            </div>
          ) : bookings.map((booking) => (
            <Card key={booking.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <h3>{booking.clientName}</h3>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{booking.eventType}</p>
                  <p className="text-sm text-muted-foreground">{booking.location}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg">${booking.value.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">{booking.date}</p>
                  <p className="text-sm text-muted-foreground">{booking.time}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={() => navigate('chat')}>
                  Message Client
                </Button>
                <Button size="sm" variant="outline">
                  View Details
                </Button>
                {booking.status === 'pending' && (
                  <>
                    <Button size="sm">Accept</Button>
                    <Button size="sm" variant="outline">Decline</Button>
                  </>
                )}
              </div>
            </Card>
          ))}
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
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('vendor-profile')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Vendor
            </Button>
            <h1>Book {vendorInfo.name}</h1>
            <p className="text-muted-foreground">Schedule your event consultation</p>
          </div>
        </div>

        {/* Vendor Info */}
        <Card className="p-4 mb-6">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={vendorInfo.image} />
              <AvatarFallback>{vendorInfo.name.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3>{vendorInfo.name}</h3>
              <p className="text-sm text-muted-foreground">{vendorInfo.category}</p>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>⭐ {vendorInfo.rating} ({vendorInfo.reviewCount})</span>
                <span>Responds in {vendorInfo.responseTime}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg">From ${vendorInfo.basePrice.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Starting price</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="p-6 space-y-6">
        {/* Event Type Selection */}
        <div>
          <h2 className="mb-4">Event Type</h2>
          <div className="grid grid-cols-2 gap-3">
            {eventTypes.map((type) => (
              <Card 
                key={type.id}
                className={`p-4 cursor-pointer transition-all ${
                  bookingData.eventType === type.id ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                }`}
                onClick={() => setBookingData({ ...bookingData, eventType: type.id })}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{type.icon}</div>
                  <h3 className="text-sm">{type.name}</h3>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Date Selection */}
        <div>
          <h2 className="mb-4">Select Date</h2>
          <Card className="overflow-hidden">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="w-full"
              disabled={(date) => date < new Date()}
            />
          </Card>
        </div>

        {/* Time Selection */}
        {selectedDate && (
          <div>
            <h2 className="mb-4">Available Times</h2>
            <div className="grid grid-cols-4 gap-3">
              {timeSlots.map((time) => (
                <Button
                  key={time}
                  variant={selectedTime === time ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTime(time)}
                  className="text-xs"
                >
                  {time}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Event Details */}
        <div className="space-y-4">
          <h2>Event Details</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">Guest Count</label>
              <Input
                type="number"
                placeholder="Number of guests"
                value={bookingData.guestCount}
                onChange={(e) => setBookingData({ ...bookingData, guestCount: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm mb-2">Budget Range</label>
              <select
                className="w-full p-2 border rounded-lg"
                value={bookingData.budget}
                onChange={(e) => setBookingData({ ...bookingData, budget: e.target.value })}
              >
                <option value="">Select budget</option>
                <option value="under-1k">Under $1,000</option>
                <option value="1k-3k">$1,000 - $3,000</option>
                <option value="3k-5k">$3,000 - $5,000</option>
                <option value="5k-10k">$5,000 - $10,000</option>
                <option value="10k-plus">$10,000+</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2">Event Location</label>
            <Input
              placeholder="Venue or address"
              value={bookingData.location}
              onChange={(e) => setBookingData({ ...bookingData, location: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm mb-2">Event Description</label>
            <Textarea
              placeholder="Tell us about your event vision and requirements..."
              value={bookingData.description}
              onChange={(e) => setBookingData({ ...bookingData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm mb-2">Special Requests</label>
            <Textarea
              placeholder="Any special requirements or questions?"
              value={bookingData.specialRequests}
              onChange={(e) => setBookingData({ ...bookingData, specialRequests: e.target.value })}
              rows={3}
            />
          </div>
        </div>

        {/* Booking Summary */}
        {selectedDate && selectedTime && bookingData.eventType && (
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="mb-3">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Event Type:</span>
                <span className="capitalize">{eventTypes.find(t => t.id === bookingData.eventType)?.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{selectedDate.toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span>{selectedTime}</span>
              </div>
              {bookingData.guestCount && (
                <div className="flex justify-between">
                  <span>Guests:</span>
                  <span>{bookingData.guestCount}</span>
                </div>
              )}
              <div className="border-t pt-2 mt-3">
                <div className="flex justify-between">
                  <span>Starting Price:</span>
                  <span>${vendorInfo.basePrice.toLocaleString()}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Final price will be determined after consultation
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Submit Button */}
        <div className="flex space-x-3">
          <Button 
            className="flex-1" 
            onClick={handleBookingSubmit}
            disabled={!selectedDate || !selectedTime || !bookingData.eventType}
          >
            Request Booking
          </Button>
          <Button variant="outline" onClick={() => navigate('chat')}>
            Message First
          </Button>
        </div>

        {/* Info Card */}
        <Card className="p-4 bg-gray-50 border-gray-200">
          <h4 className="mb-2">What happens next?</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Your booking request will be sent to the vendor</p>
            <p>• They'll respond within {vendorInfo.responseTime}</p>
            <p>• You can discuss details and finalize pricing</p>
            <p>• Payment is only required after final agreement</p>
          </div>
        </Card>
      </div>
    </div>
  );
}