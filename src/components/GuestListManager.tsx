import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';
import { useApp } from '../utils/app-context';
import { useAuth } from '../utils/supabase/auth-context';
import LoadingStates from './LoadingStates';
import ErrorStates from './ErrorStates';

interface GuestListManagerProps {
  navigate: (page: string) => void;
}

export default function GuestListManager({ navigate }: GuestListManagerProps) {
  const { user } = useAuth();
  const { 
    guests, 
    currentEvent, 
    currentEventId, 
    loading, 
    error, 
    loadGuests, 
    addGuest, 
    updateGuest, 
    removeGuest,
    clearError 
  } = useApp();

  const [selectedGroup, setSelectedGroup] = useState('all');
  const [isAddingGuest, setIsAddingGuest] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingGuest, setEditingGuest] = useState<string | null>(null);
  const [isImportingGuests, setIsImportingGuests] = useState(false);
  const [bulkText, setBulkText] = useState('');
  
  // New guest form state
  const [newGuest, setNewGuest] = useState({
    name: '',
    email: '',
    phone: '',
    group: 'family',
    plusOne: false,
    guestCount: 1,
    dietaryRestrictions: '',
    address: '',
    notes: ''
  });

  // Form validation
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});

  const groups = ['all', 'family', 'friends', 'work', 'vendors', 'plus-ones', 'other'];

  useEffect(() => {
    if (currentEventId) {
      loadGuests(currentEventId);
    }
  }, [currentEventId, loadGuests]);

  const filteredGuests = guests.filter(guest => {
    const matchesGroup = selectedGroup === 'all' || guest.group === selectedGroup;
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (guest.phone && guest.phone.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesEvent = !currentEventId || guest.eventId === currentEventId;
    return matchesGroup && matchesSearch && matchesEvent;
  });

  const stats = {
    total: filteredGuests.length,
    confirmed: filteredGuests.filter(g => g.rsvpStatus === 'confirmed').length,
    pending: filteredGuests.filter(g => g.rsvpStatus === 'pending').length,
    declined: filteredGuests.filter(g => g.rsvpStatus === 'declined').length,
    totalAttending: filteredGuests.filter(g => g.rsvpStatus === 'confirmed').reduce((sum, g) => sum + g.guestCount, 0),
    checkedIn: filteredGuests.filter(g => g.checkedIn).length,
    invitesSent: filteredGuests.filter(g => g.inviteSent).length
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'declined': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    if (!newGuest.name.trim()) {
      errors.name = 'Name is required';
    }
    
    if (!newGuest.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newGuest.email)) {
      errors.email = 'Please enter a valid email address';
    } else {
      // Check for duplicate emails
      const existingGuest = guests.find(g => 
        g.email.toLowerCase() === newGuest.email.toLowerCase() && 
        g.eventId === currentEventId
      );
      if (existingGuest) {
        errors.email = 'A guest with this email already exists';
      }
    }
    
    if (newGuest.phone && !/^[\+]?[\d\s\-\(\)]{10,}$/.test(newGuest.phone.replace(/\s/g, ''))) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddGuest = async () => {
    if (!validateForm()) return;

    try {
      await addGuest({
        ...newGuest,
        rsvpStatus: 'pending',
        inviteSent: false,
        checkedIn: false,
        eventId: currentEventId || undefined
      });
      
      setIsAddingGuest(false);
      resetForm();
    } catch (err) {
      console.error('Add guest error:', err);
      setFormErrors({ submit: 'Failed to add guest. Please try again.' });
    }
  };

  const resetForm = () => {
    setNewGuest({
      name: '',
      email: '',
      phone: '',
      group: 'family',
      plusOne: false,
      guestCount: 1,
      dietaryRestrictions: '',
      address: '',
      notes: ''
    });
    setFormErrors({});
  };

  const handleBulkImport = async () => {
    const lines = bulkText.split('\n').filter(line => line.trim());
    const importedGuests = [];
    const errors = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const parts = line.split(',').map(p => p.trim());
      
      if (parts.length >= 2) {
        const [name, email, phone = '', group = 'other'] = parts;
        
        if (name && email) {
          // Check for valid email
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push(`Line ${i + 1}: Invalid email format`);
            continue;
          }
          
          // Check for duplicates
          const exists = guests.find(g => g.email.toLowerCase() === email.toLowerCase());
          if (exists) {
            errors.push(`Line ${i + 1}: Guest with email ${email} already exists`);
            continue;
          }
          
          importedGuests.push({
            name,
            email,
            phone,
            group: groups.includes(group) ? group : 'other',
            plusOne: false,
            guestCount: 1,
            dietaryRestrictions: '',
            rsvpStatus: 'pending' as const,
            inviteSent: false,
            checkedIn: false,
            eventId: currentEventId || undefined
          });
        } else {
          errors.push(`Line ${i + 1}: Missing name or email`);
        }
      } else {
        errors.push(`Line ${i + 1}: Invalid format (need at least name and email)`);
      }
    }

    // Import valid guests
    for (const guest of importedGuests) {
      try {
        await addGuest(guest);
      } catch (err) {
        errors.push(`Failed to import ${guest.name}`);
      }
    }

    if (errors.length > 0) {
      alert(`Import completed with ${errors.length} errors:\n${errors.join('\n')}`);
    } else {
      alert(`Successfully imported ${importedGuests.length} guests!`);
    }

    setIsImportingGuests(false);
    setBulkText('');
  };

  const updateGuestStatus = async (guestId: string, status: 'confirmed' | 'pending' | 'declined') => {
    await updateGuest(guestId, { 
      rsvpStatus: status,
      guestCount: status === 'declined' ? 0 : (guests.find(g => g.id === guestId)?.guestCount || 1)
    });
  };

  const toggleCheckIn = async (guestId: string) => {
    const guest = guests.find(g => g.id === guestId);
    if (guest) {
      await updateGuest(guestId, { checkedIn: !guest.checkedIn });
    }
  };

  const sendInvite = async (guestId: string) => {
    await updateGuest(guestId, { inviteSent: true });
  };

  const sendAllInvites = async () => {
    const unsentGuests = filteredGuests.filter(g => !g.inviteSent);
    for (const guest of unsentGuests) {
      await updateGuest(guest.id, { inviteSent: true });
    }
  };

  const exportGuestList = () => {
    const csvContent = [
      'Name,Email,Phone,Group,RSVP Status,Guest Count,Dietary Restrictions,Checked In',
      ...filteredGuests.map(guest => 
        `"${guest.name}","${guest.email}","${guest.phone || ''}","${guest.group}","${guest.rsvpStatus}",${guest.guestCount},"${guest.dietaryRestrictions || ''}","${guest.checkedIn ? 'Yes' : 'No'}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guest-list-${currentEvent?.name || 'event'}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading && guests.length === 0) {
    return <LoadingStates type="page" />;
  }

  if (error) {
    return (
      <ErrorStates
        type="loadError"
        navigate={navigate}
        action={() => {
          clearError();
          if (currentEventId) {
            loadGuests(currentEventId);
          }
        }}
      />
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
              onClick={() => navigate('client-dashboard')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Button>
            <h1>Guest List</h1>
            <p className="text-muted-foreground">
              {currentEvent ? `Managing guests for ${currentEvent.name}` : 'Manage your event guests and RSVPs'}
            </p>
          </div>
          <div className="flex space-x-2">
            <Dialog open={isImportingGuests} onOpenChange={setIsImportingGuests}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  Import
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Import Guests</DialogTitle>
                  <DialogDescription>
                    Import multiple guests at once using CSV format. Enter one guest per line with the format: Name, Email, Phone (optional), Group (optional).
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Format: Name, Email, Phone (optional), Group (optional)</Label>
                    <p className="text-sm text-muted-foreground mb-2">
                      Enter one guest per line. Example:<br/>
                      John Doe, john@email.com, +1234567890, family<br/>
                      Jane Smith, jane@email.com
                    </p>
                    <Textarea
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      placeholder="John Doe, john@email.com, +1234567890, family
Jane Smith, jane@email.com, , friends"
                      className="h-32"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" className="flex-1" onClick={() => setIsImportingGuests(false)}>
                      Cancel
                    </Button>
                    <Button 
                      className="flex-1 clkdit-button-gradient" 
                      onClick={handleBulkImport}
                      disabled={!bulkText.trim()}
                    >
                      Import Guests
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isAddingGuest} onOpenChange={setIsAddingGuest}>
              <DialogTrigger asChild>
                <Button className="clkdit-button-gradient">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Guest
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Guest</DialogTitle>
                  <DialogDescription>
                    Add a new guest to your event. Fill in the required information and any additional details.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  {formErrors.submit && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-red-800 text-sm">{formErrors.submit}</p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="guest-name">Full Name *</Label>
                    <Input
                      id="guest-name"
                      value={newGuest.name}
                      onChange={(e) => {
                        setNewGuest(prev => ({ ...prev, name: e.target.value }));
                        if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                      }}
                      placeholder="Enter guest's full name"
                      className={formErrors.name ? 'border-red-500' : ''}
                    />
                    {formErrors.name && <p className="text-red-500 text-sm">{formErrors.name}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="guest-email">Email *</Label>
                    <Input
                      id="guest-email"
                      type="email"
                      value={newGuest.email}
                      onChange={(e) => {
                        setNewGuest(prev => ({ ...prev, email: e.target.value }));
                        if (formErrors.email) setFormErrors(prev => ({ ...prev, email: '' }));
                      }}
                      placeholder="guest@email.com"
                      className={formErrors.email ? 'border-red-500' : ''}
                    />
                    {formErrors.email && <p className="text-red-500 text-sm">{formErrors.email}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="guest-phone">Phone</Label>
                    <Input
                      id="guest-phone"
                      value={newGuest.phone}
                      onChange={(e) => {
                        setNewGuest(prev => ({ ...prev, phone: e.target.value }));
                        if (formErrors.phone) setFormErrors(prev => ({ ...prev, phone: '' }));
                      }}
                      placeholder="+1 (555) 123-4567"
                      className={formErrors.phone ? 'border-red-500' : ''}
                    />
                    {formErrors.phone && <p className="text-red-500 text-sm">{formErrors.phone}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="guest-group">Group</Label>
                    <Select value={newGuest.group} onValueChange={(value) => setNewGuest(prev => ({ ...prev, group: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="family">Family</SelectItem>
                        <SelectItem value="friends">Friends</SelectItem>
                        <SelectItem value="work">Work</SelectItem>
                        <SelectItem value="vendors">Vendors</SelectItem>
                        <SelectItem value="plus-ones">Plus Ones</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="plus-one">Allow Plus One</Label>
                    <Switch
                      id="plus-one"
                      checked={newGuest.plusOne}
                      onCheckedChange={(checked) => setNewGuest(prev => ({ 
                        ...prev, 
                        plusOne: checked,
                        guestCount: checked ? 2 : 1
                      }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="guest-count">Guest Count</Label>
                    <Select 
                      value={newGuest.guestCount.toString()} 
                      onValueChange={(value) => setNewGuest(prev => ({ ...prev, guestCount: parseInt(value) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1,2,3,4,5,6,7,8].map(num => (
                          <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={newGuest.address}
                      onChange={(e) => setNewGuest(prev => ({ ...prev, address: e.target.value }))}
                      placeholder="123 Main St, City, State ZIP"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="dietary">Dietary Restrictions</Label>
                    <Textarea
                      id="dietary"
                      value={newGuest.dietaryRestrictions}
                      onChange={(e) => setNewGuest(prev => ({ ...prev, dietaryRestrictions: e.target.value }))}
                      placeholder="Any dietary restrictions or allergies..."
                      className="h-16"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={newGuest.notes}
                      onChange={(e) => setNewGuest(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Additional notes about this guest..."
                      className="h-16"
                    />
                  </div>
                  
                  <div className="flex space-x-2 pt-4">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        setIsAddingGuest(false);
                        resetForm();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      className="flex-1 clkdit-button-gradient"
                      onClick={handleAddGuest}
                      disabled={!newGuest.name || !newGuest.email}
                    >
                      Add Guest
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Enhanced Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Guests</p>
                <p className="text-2xl">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
                </svg>
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Attending</p>
                <p className="text-2xl text-green-600">{stats.totalAttending}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Stats */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-lg text-green-600">{stats.confirmed}</p>
              <p className="text-xs text-muted-foreground">Confirmed</p>
            </div>
            <div>
              <p className="text-lg text-yellow-600">{stats.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div>
              <p className="text-lg text-red-600">{stats.declined}</p>
              <p className="text-xs text-muted-foreground">Declined</p>
            </div>
            <div>
              <p className="text-lg text-blue-600">{stats.checkedIn}</p>
              <p className="text-xs text-muted-foreground">Checked In</p>
            </div>
          </div>
        </Card>

        {/* Search and Filter */}
        <div className="space-y-3">
          <Input
            placeholder="Search guests by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {groups.map((group) => (
              <Button
                key={group}
                variant={selectedGroup === group ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedGroup(group)}
                className={`whitespace-nowrap ${selectedGroup === group ? 'clkdit-button-gradient' : ''}`}
              >
                {group.charAt(0).toUpperCase() + group.slice(1).replace('-', ' ')}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Action Buttons */}
        <div className="flex space-x-2 mb-6">
          <Button variant="outline" className="flex-1" onClick={sendAllInvites}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Send Invites ({stats.total - stats.invitesSent})
          </Button>
          <Button variant="outline" className="flex-1" onClick={exportGuestList}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </Button>
        </div>

        {/* Guest List */}
        <div className="space-y-3">
          {filteredGuests.length > 0 ? (
            filteredGuests.map((guest) => (
              <Card key={guest.id} className="p-4">
                <div className="flex items-start space-x-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>
                      {guest.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="mb-1">{guest.name}</h3>
                        <p className="text-sm text-muted-foreground">{guest.email}</p>
                        {guest.phone && (
                          <p className="text-sm text-muted-foreground">{guest.phone}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        <Badge className={getStatusColor(guest.rsvpStatus)}>
                          {guest.rsvpStatus}
                        </Badge>
                        {guest.checkedIn && (
                          <Badge className="bg-blue-100 text-blue-800">
                            Checked In
                          </Badge>
                        )}
                        {guest.inviteSent && (
                          <Badge variant="outline" className="text-xs">
                            Invite Sent
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="capitalize">{guest.group.replace('-', ' ')}</span>
                        <span>{guest.guestCount} guest{guest.guestCount !== 1 ? 's' : ''}</span>
                        {guest.plusOne && <span>+1 allowed</span>}
                      </div>
                    </div>
                    
                    {guest.dietaryRestrictions && (
                      <p className="text-sm text-muted-foreground mb-3">
                        Dietary: {guest.dietaryRestrictions}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2">
                      {guest.rsvpStatus === 'pending' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateGuestStatus(guest.id, 'confirmed')}
                          >
                            Confirm
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateGuestStatus(guest.id, 'declined')}
                          >
                            Decline
                          </Button>
                        </>
                      )}
                      
                      {guest.rsvpStatus === 'confirmed' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => toggleCheckIn(guest.id)}
                        >
                          {guest.checkedIn ? 'Check Out' : 'Check In'}
                        </Button>
                      )}
                      
                      {!guest.inviteSent && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => sendInvite(guest.id)}
                        >
                          Send Invite
                        </Button>
                      )}
                      
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => removeGuest(guest.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">No guests found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || selectedGroup !== 'all' 
                  ? 'Try adjusting your search or filter settings' 
                  : 'Start by adding guests to your event'
                }
              </p>
              {(!searchTerm && selectedGroup === 'all') && (
                <Button className="clkdit-button-gradient" onClick={() => setIsAddingGuest(true)}>
                  Add Your First Guest
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}