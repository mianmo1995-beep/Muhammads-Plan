import React, { useState, useCallback } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import LoadingStates from './LoadingStates';

interface AdminDashboardProps {
  navigate: (page: string) => void;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'vendor' | 'client';
  status: 'active' | 'suspended' | 'pending';
  joinDate: string;
  lastActive: string;
  verified: boolean;
  avatar?: string;
}

interface Service {
  id: string;
  title: string;
  vendor: string;
  category: string;
  status: 'approved' | 'pending' | 'rejected';
  price: number;
  rating: number;
  bookings: number;
  submittedDate: string;
}

interface Booking {
  id: string;
  clientName: string;
  vendorName: string;
  service: string;
  date: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  amount: number;
  paymentStatus: 'paid' | 'pending' | 'refunded';
}

interface Analytics {
  totalUsers: number;
  totalVendors: number;
  totalClients: number;
  totalBookings: number;
  totalRevenue: number;
  monthlyGrowth: number;
  averageRating: number;
  pendingApprovals: number;
}

export default function AdminDashboard({ navigate }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  // Mock data
  const analytics: Analytics = {
    totalUsers: 1247,
    totalVendors: 324,
    totalClients: 923,
    totalBookings: 856,
    totalRevenue: 125600,
    monthlyGrowth: 12.5,
    averageRating: 4.7,
    pendingApprovals: 23
  };

  const recentUsers: User[] = [
    {
      id: '1', name: 'Sarah Johnson', email: 'sarah@example.com', role: 'vendor',
      status: 'active', joinDate: '2024-01-15', lastActive: '2 hours ago', verified: true,
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format'
    },
    {
      id: '2', name: 'Michael Chen', email: 'michael@example.com', role: 'client',
      status: 'active', joinDate: '2024-01-14', lastActive: '1 day ago', verified: true
    },
    {
      id: '3', name: 'Emily Rodriguez', email: 'emily@example.com', role: 'vendor',
      status: 'pending', joinDate: '2024-01-13', lastActive: '3 hours ago', verified: false
    },
    {
      id: '4', name: 'David Wilson', email: 'david@example.com', role: 'client',
      status: 'active', joinDate: '2024-01-12', lastActive: '5 hours ago', verified: true
    },
    {
      id: '5', name: 'Lisa Thompson', email: 'lisa@example.com', role: 'vendor',
      status: 'suspended', joinDate: '2024-01-10', lastActive: '2 days ago', verified: true
    }
  ];

  const pendingServices: Service[] = [
    {
      id: '1', title: 'Wedding Photography Package', vendor: 'Sarah Johnson',
      category: 'Photography', status: 'pending', price: 2500, rating: 0, bookings: 0,
      submittedDate: '2024-01-15'
    },
    {
      id: '2', title: 'Garden Wedding Venue', vendor: 'Bella Vista Gardens',
      category: 'Venue', status: 'pending', price: 4500, rating: 0, bookings: 0,
      submittedDate: '2024-01-14'
    },
    {
      id: '3', title: 'Catering Services', vendor: 'Emma\'s Gourmet',
      category: 'Catering', status: 'pending', price: 85, rating: 0, bookings: 0,
      submittedDate: '2024-01-13'
    }
  ];

  const recentBookings: Booking[] = [
    {
      id: '1', clientName: 'Michael Chen', vendorName: 'Sarah Johnson',
      service: 'Wedding Photography', date: '2024-03-15', status: 'confirmed',
      amount: 2500, paymentStatus: 'paid'
    },
    {
      id: '2', clientName: 'Emily Davis', vendorName: 'Bella Vista Gardens',
      service: 'Garden Wedding Venue', date: '2024-04-20', status: 'pending',
      amount: 4500, paymentStatus: 'pending'
    },
    {
      id: '3', clientName: 'David Wilson', vendorName: 'Emma\'s Gourmet',
      service: 'Catering Services', date: '2024-03-28', status: 'confirmed',
      amount: 3400, paymentStatus: 'paid'
    }
  ];

  // Handle user actions
  const handleUserAction = useCallback((userId: string, action: 'approve' | 'suspend' | 'activate') => {
    setLoading(true);
    setTimeout(() => {
      console.log(`${action} user ${userId}`);
      setLoading(false);
    }, 1000);
  }, []);

  const handleServiceAction = useCallback((serviceId: string, action: 'approve' | 'reject') => {
    setLoading(true);
    setTimeout(() => {
      console.log(`${action} service ${serviceId}`);
      setLoading(false);
    }, 1000);
  }, []);

  const handleBookingAction = useCallback((bookingId: string, action: 'confirm' | 'cancel') => {
    setLoading(true);
    setTimeout(() => {
      console.log(`${action} booking ${bookingId}`);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'approved': case 'confirmed': case 'paid': case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'suspended': case 'rejected': case 'cancelled': case 'refunded':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <LoadingStates type="page" message="Processing..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage users, services, and platform operations</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0-6V4m0 6h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Export Report
            </Button>
            <Button className="clkdit-button-gradient" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Settings
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalUsers.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.totalBookings.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Bookings</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold">${analytics.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics.pendingApprovals}</p>
                <p className="text-xs text-muted-foreground">Pending Approvals</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recent Users */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Recent Users</h3>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('users')}>
                    View All
                  </Button>
                </div>
                <div className="space-y-3">
                  {recentUsers.slice(0, 3).map((user) => (
                    <div key={user.id} className="flex items-center space-x-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <Badge className={getStatusColor(user.status)}>{user.status}</Badge>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Pending Services */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Pending Services</h3>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('services')}>
                    View All
                  </Button>
                </div>
                <div className="space-y-3">
                  {pendingServices.slice(0, 3).map((service) => (
                    <div key={service.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm">{service.title}</p>
                        <Badge className={getStatusColor(service.status)}>{service.status}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{service.vendor}</span>
                        <span>${service.price.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Performance Metrics */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Platform Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Monthly Growth</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold">{analytics.monthlyGrowth}%</p>
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V7H7" />
                    </svg>
                  </div>
                  <Progress value={analytics.monthlyGrowth} className="mt-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Average Rating</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold">{analytics.averageRating}</p>
                    <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <Progress value={analytics.averageRating * 20} className="mt-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Vendor/Client Ratio</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold">{Math.round((analytics.totalVendors / analytics.totalClients) * 100)}%</p>
                  </div>
                  <Progress value={(analytics.totalVendors / analytics.totalClients) * 100} className="mt-2" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Booking Conversion</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-2xl font-bold">68%</p>
                  </div>
                  <Progress value={68} className="mt-2" />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                />
                <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="vendor">Vendors</SelectItem>
                    <SelectItem value="client">Clients</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="clkdit-button-gradient">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add User
              </Button>
            </div>

            <Card>
              <div className="p-6">
                <div className="space-y-4">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center space-x-2">
                            <p className="font-medium">{user.name}</p>
                            {user.verified && (
                              <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground mt-1">
                            <span>Role: {user.role}</span>
                            <span>Joined: {user.joinDate}</span>
                            <span>Last active: {user.lastActive}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(user.status)}>{user.status}</Badge>
                        <div className="flex space-x-1">
                          {user.status === 'pending' && (
                            <Button size="sm" variant="outline" onClick={() => handleUserAction(user.id, 'approve')}>
                              Approve
                            </Button>
                          )}
                          {user.status === 'active' && (
                            <Button size="sm" variant="outline" onClick={() => handleUserAction(user.id, 'suspend')}>
                              Suspend
                            </Button>
                          )}
                          {user.status === 'suspended' && (
                            <Button size="sm" variant="outline" onClick={() => handleUserAction(user.id, 'activate')}>
                              Activate
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Service Management</h3>
              <Button variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filter Services
              </Button>
            </div>

            <Card>
              <div className="p-6">
                <div className="space-y-4">
                  {pendingServices.map((service) => (
                    <div key={service.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium">{service.title}</h4>
                          <p className="text-sm text-muted-foreground">by {service.vendor}</p>
                        </div>
                        <Badge className={getStatusColor(service.status)}>{service.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-muted-foreground">Category</p>
                          <p className="font-medium">{service.category}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Price</p>
                          <p className="font-medium">${service.price.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Submitted</p>
                          <p className="font-medium">{service.submittedDate}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Rating</p>
                          <p className="font-medium">{service.rating || 'New'}</p>
                        </div>
                      </div>
                      {service.status === 'pending' && (
                        <div className="flex space-x-2">
                          <Button size="sm" className="clkdit-button-gradient" onClick={() => handleServiceAction(service.id, 'approve')}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleServiceAction(service.id, 'reject')}>
                            Reject
                          </Button>
                          <Button size="sm" variant="ghost">
                            View Details
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Booking Management</h3>
              <Button variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export Bookings
              </Button>
            </div>

            <Card>
              <div className="p-6">
                <div className="space-y-4">
                  {recentBookings.map((booking) => (
                    <div key={booking.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium">{booking.service}</h4>
                          <p className="text-sm text-muted-foreground">
                            {booking.clientName} → {booking.vendorName}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                          <Badge className={getStatusColor(booking.paymentStatus)}>{booking.paymentStatus}</Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-muted-foreground">Event Date</p>
                          <p className="font-medium">{booking.date}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Amount</p>
                          <p className="font-medium">${booking.amount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Booking ID</p>
                          <p className="font-medium">#{booking.id}</p>
                        </div>
                      </div>
                      {booking.status === 'pending' && (
                        <div className="flex space-x-2">
                          <Button size="sm" className="clkdit-button-gradient" onClick={() => handleBookingAction(booking.id, 'confirm')}>
                            Confirm
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleBookingAction(booking.id, 'cancel')}>
                            Cancel
                          </Button>
                          <Button size="sm" variant="ghost">
                            View Details
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold mb-4">User Growth</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Vendors</span>
                    <span className="font-medium">{analytics.totalVendors}</span>
                  </div>
                  <Progress value={(analytics.totalVendors / analytics.totalUsers) * 100} />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Clients</span>
                    <span className="font-medium">{analytics.totalClients}</span>
                  </div>
                  <Progress value={(analytics.totalClients / analytics.totalUsers) * 100} />
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Revenue Metrics</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Revenue</span>
                    <span className="font-medium">${analytics.totalRevenue.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Monthly Growth</span>
                    <span className="font-medium text-green-600">+{analytics.monthlyGrowth}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Booking</span>
                    <span className="font-medium">${Math.round(analytics.totalRevenue / analytics.totalBookings).toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Platform Health</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">98.5%</p>
                  <p className="text-sm text-muted-foreground">Uptime</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">1.2s</p>
                  <p className="text-sm text-muted-foreground">Avg Load Time</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-purple-600">92%</p>
                  <p className="text-sm text-muted-foreground">User Satisfaction</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-orange-600">0.1%</p>
                  <p className="text-sm text-muted-foreground">Error Rate</p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}