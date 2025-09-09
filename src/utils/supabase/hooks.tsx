import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './auth-context';
import { api } from '../api';

export function useApi() {
  const { session } = useAuth();

  const makeRequest = useCallback(async <T = any>(
    apiCall: (accessToken?: string) => Promise<{ success: boolean; data?: T; error?: string }>
  ) => {
    if (!session?.access_token) {
      return { success: false, error: 'No authentication token' };
    }
    
    return await apiCall(session.access_token);
  }, [session?.access_token]);

  return { makeRequest };
}

export function useServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadServices = useCallback(async (params?: any) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await api.getServices(params);
      if (response.success) {
        setServices(response.data || []);
      } else {
        setError(response.error || 'Failed to load services');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  return { services, loading, error, loadServices };
}

export function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { makeRequest } = useApi();

  const loadConversations = useCallback(async () => {
    setLoading(true);
    setError('');
    
    const response = await makeRequest(api.getConversations);
    if (response.success) {
      setConversations(response.data || []);
    } else {
      setError(response.error || 'Failed to load conversations');
    }
    setLoading(false);
  }, [makeRequest]);

  const createConversation = useCallback(async (participantId: string, initialMessage = '') => {
    const response = await makeRequest((token) => 
      api.createConversation(participantId, initialMessage, token!)
    );
    
    if (response.success) {
      await loadConversations();
      return response.data;
    } else {
      setError(response.error || 'Failed to create conversation');
      return null;
    }
  }, [makeRequest, loadConversations]);

  return { conversations, loading, error, loadConversations, createConversation };
}

export function useMessages(conversationId: string | null) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { makeRequest } = useApi();

  const loadMessages = useCallback(async () => {
    if (!conversationId) return;
    
    setLoading(true);
    setError('');
    
    const response = await makeRequest((token) => 
      api.getMessages(conversationId, token!)
    );
    
    if (response.success) {
      setMessages(response.data || []);
    } else {
      setError(response.error || 'Failed to load messages');
    }
    setLoading(false);
  }, [conversationId, makeRequest]);

  const sendMessage = useCallback(async (content: string) => {
    if (!conversationId) return null;
    
    const response = await makeRequest((token) => 
      api.sendMessage({ conversationId, content }, token!)
    );
    
    if (response.success) {
      setMessages(prev => [...prev, response.data]);
      return response.data;
    } else {
      setError(response.error || 'Failed to send message');
      return null;
    }
  }, [conversationId, makeRequest]);

  useEffect(() => {
    if (conversationId) {
      loadMessages();
    }
  }, [conversationId, loadMessages]);

  return { messages, loading, error, loadMessages, sendMessage };
}

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { makeRequest } = useApi();

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    
    const response = await makeRequest(api.getNotifications);
    if (response.success) {
      setNotifications(response.data || []);
    } else {
      setError(response.error || 'Failed to load notifications');
    }
    setLoading(false);
  }, [makeRequest]);

  const markAsRead = useCallback(async (notificationId: string) => {
    const response = await makeRequest((token) => 
      api.markNotificationRead(notificationId, token!)
    );
    
    if (response.success) {
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, read: true, readAt: new Date().toISOString() }
            : notif
        )
      );
    } else {
      setError(response.error || 'Failed to mark notification as read');
    }
  }, [makeRequest]);

  return { notifications, loading, error, loadNotifications, markAsRead };
}

export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { makeRequest } = useApi();

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    
    const response = await makeRequest(api.getBookings);
    if (response.success) {
      setBookings(response.data || []);
    } else {
      setError(response.error || 'Failed to load bookings');
    }
    setLoading(false);
  }, [makeRequest]);

  const createBooking = useCallback(async (bookingData: any) => {
    const response = await makeRequest((token) => 
      api.createBooking(bookingData, token!)
    );
    
    if (response.success) {
      await loadBookings();
      return response.data;
    } else {
      setError(response.error || 'Failed to create booking');
      return null;
    }
  }, [makeRequest, loadBookings]);

  const updateBooking = useCallback(async (bookingId: string, updates: any) => {
    const response = await makeRequest((token) => 
      api.updateBooking(bookingId, updates, token!)
    );
    
    if (response.success) {
      await loadBookings();
      return response.data;
    } else {
      setError(response.error || 'Failed to update booking');
      return null;
    }
  }, [makeRequest, loadBookings]);

  return { bookings, loading, error, loadBookings, createBooking, updateBooking };
}

export function useTasks(eventId?: string) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { makeRequest } = useApi();

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    
    const response = await makeRequest((token) => 
      api.getTasks(token!, eventId)
    );
    
    if (response.success) {
      setTasks(response.data || []);
    } else {
      setError(response.error || 'Failed to load tasks');
    }
    setLoading(false);
  }, [makeRequest, eventId]);

  const createTask = useCallback(async (taskData: any) => {
    const response = await makeRequest((token) => 
      api.createTask(taskData, token!)
    );
    
    if (response.success) {
      await loadTasks();
      return response.data;
    } else {
      setError(response.error || 'Failed to create task');
      return null;
    }
  }, [makeRequest, loadTasks]);

  const updateTask = useCallback(async (taskId: string, updates: any) => {
    const response = await makeRequest((token) => 
      api.updateTask(taskId, updates, token!)
    );
    
    if (response.success) {
      await loadTasks();
      return response.data;
    } else {
      setError(response.error || 'Failed to update task');
      return null;
    }
  }, [makeRequest, loadTasks]);

  return { tasks, loading, error, loadTasks, createTask, updateTask };
}