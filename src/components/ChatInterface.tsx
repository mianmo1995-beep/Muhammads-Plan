import React, { useState, useEffect, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { useAuth } from '../utils/supabase/auth-context';
import { useApp } from '../utils/app-context';
import LoadingStates from './LoadingStates';
import ErrorStates from './ErrorStates';

interface ChatInterfaceProps {
  navigate?: (page: string) => void;
}

interface Conversation {
  id: string;
  participants: Array<{
    id: string;
    name: string;
    avatar?: string;
    role?: string;
  }>;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'file';
  fileName?: string;
  fileUrl?: string;
}

export default function ChatInterface({ navigate }: ChatInterfaceProps) {
  const { user, session } = useAuth();
  const { loading: appLoading, error: appError } = useApp();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data for demonstration
  const mockConversations: Conversation[] = [
    {
      id: 'conv-1',
      participants: [
        {
          id: user?.id || 'current-user',
          name: 'You',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&auto=format',
          role: 'client'
        },
        {
          id: 'vendor-1',
          name: 'Sarah Johnson Photography',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format',
          role: 'vendor'
        }
      ],
      lastMessage: 'Thank you for your interest! I would love to discuss your wedding photography needs.',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
      unreadCount: 2,
      isOnline: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
    },
    {
      id: 'conv-2',
      participants: [
        {
          id: user?.id || 'current-user',
          name: 'You',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&auto=format',
          role: 'client'
        },
        {
          id: 'vendor-2',
          name: 'Bella Vista Gardens',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&auto=format',
          role: 'vendor'
        }
      ],
      lastMessage: 'Our venue is perfect for outdoor ceremonies. Would you like to schedule a visit?',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
      unreadCount: 0,
      isOnline: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
    },
    {
      id: 'conv-3',
      participants: [
        {
          id: user?.id || 'current-user',
          name: 'You',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&auto=format',
          role: 'client'
        },
        {
          id: 'vendor-3',
          name: 'Emma\'s Gourmet Catering',
          avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&auto=format',
          role: 'vendor'
        }
      ],
      lastMessage: 'We can accommodate all dietary restrictions. Let me send you our sample menu.',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
      unreadCount: 1,
      isOnline: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    }
  ];

  const mockMessages: { [key: string]: Message[] } = {
    'conv-1': [
      {
        id: 'msg-1',
        conversationId: 'conv-1',
        senderId: user?.id || 'current-user',
        senderName: 'You',
        content: 'Hi Sarah! I\'m looking for a wedding photographer for my June wedding. Could you tell me more about your packages?',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        type: 'text'
      },
      {
        id: 'msg-2',
        conversationId: 'conv-1',
        senderId: 'vendor-1',
        senderName: 'Sarah Johnson Photography',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format',
        content: 'Hello! Congratulations on your upcoming wedding! I would love to be part of your special day. I have several packages available.',
        timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        type: 'text'
      },
      {
        id: 'msg-3',
        conversationId: 'conv-1',
        senderId: 'vendor-1',
        senderName: 'Sarah Johnson Photography',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format',
        content: 'My premium package includes 8 hours of coverage, engagement session, and over 500 edited photos. Would you like to schedule a call to discuss details?',
        timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
        type: 'text'
      },
      {
        id: 'msg-4',
        conversationId: 'conv-1',
        senderId: 'vendor-1',
        senderName: 'Sarah Johnson Photography',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25d2fd7?w=150&h=150&fit=crop&auto=format',
        content: 'Thank you for your interest! I would love to discuss your wedding photography needs.',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        type: 'text'
      }
    ],
    'conv-2': [
      {
        id: 'msg-5',
        conversationId: 'conv-2',
        senderId: user?.id || 'current-user',
        senderName: 'You',
        content: 'Do you have availability for outdoor weddings in June?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
        type: 'text'
      },
      {
        id: 'msg-6',
        conversationId: 'conv-2',
        senderId: 'vendor-2',
        senderName: 'Bella Vista Gardens',
        senderAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&auto=format',
        content: 'Yes! We have several dates available in June. Our venue is perfect for outdoor ceremonies. Would you like to schedule a visit?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        type: 'text'
      }
    ],
    'conv-3': [
      {
        id: 'msg-7',
        conversationId: 'conv-3',
        senderId: user?.id || 'current-user',
        senderName: 'You',
        content: 'What dietary restrictions can you accommodate?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
        type: 'text'
      },
      {
        id: 'msg-8',
        conversationId: 'conv-3',
        senderId: 'vendor-3',
        senderName: 'Emma\'s Gourmet Catering',
        senderAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&auto=format',
        content: 'We can accommodate all dietary restrictions including vegan, gluten-free, kosher, and halal. Let me send you our sample menu.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        type: 'text'
      }
    ]
  };

  useEffect(() => {
    const loadConversations = async () => {
      if (!session?.access_token) {
        setConversations(mockConversations);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { api } = await import('../utils/api');
        const response = await api.getConversations(session.access_token);
        
        if (response.success && response.data) {
          setConversations(response.data);
          setError('');
        } else {
          console.log('Using mock conversations, API failed:', response.error);
          setConversations(mockConversations);
          setError('');
        }
      } catch (err) {
        console.error('Failed to load conversations:', err);
        setConversations(mockConversations);
        setError('');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadConversations();
    }
  }, [user, session]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedChat || !session?.access_token) {
        setMessages(mockMessages[selectedChat] || []);
        return;
      }

      try {
        const { api } = await import('../utils/api');
        const response = await api.getMessages(selectedChat, session.access_token);
        
        if (response.success && response.data) {
          setMessages(response.data);
        } else {
          console.log('Using mock messages, API failed:', response.error);
          setMessages(mockMessages[selectedChat] || []);
        }
      } catch (err) {
        console.error('Failed to load messages:', err);
        setMessages(mockMessages[selectedChat] || []);
      }
    };

    if (selectedChat) {
      loadMessages();
    }
  }, [selectedChat, session]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedChat || sending) return;

    try {
      setSending(true);
      const messageContent = message.trim();
      setMessage(''); // Clear input immediately for better UX

      // Create optimistic message
      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        conversationId: selectedChat,
        senderId: user?.id || 'current-user',
        senderName: 'You',
        content: messageContent,
        timestamp: new Date().toISOString(),
        type: 'text'
      };

      setMessages(prev => [...prev, optimisticMessage]);

      if (session?.access_token) {
        try {
          const { api } = await import('../utils/api');
          const response = await api.sendMessage({
            conversationId: selectedChat,
            content: messageContent,
            type: 'text'
          }, session.access_token);
          
          if (response.success && response.data) {
            // Replace optimistic message with real one
            setMessages(prev => prev.map(msg => 
              msg.id === optimisticMessage.id ? response.data : msg
            ));
            
            // Update conversation
            setConversations(prev => prev.map(conv => 
              conv.id === selectedChat 
                ? { ...conv, lastMessage: messageContent, lastMessageTime: response.data.timestamp }
                : conv
            ));
          } else {
            console.error('Failed to send message:', response.error);
          }
        } catch (apiError) {
          console.error('API error sending message:', apiError);
        }
      } else {
        // Mock response for demo mode
        setTimeout(() => {
          const vendorResponse: Message = {
            id: `msg-${Date.now()}`,
            conversationId: selectedChat,
            senderId: conversations.find(c => c.id === selectedChat)?.participants.find(p => p.id !== user?.id)?.id || 'vendor',
            senderName: conversations.find(c => c.id === selectedChat)?.participants.find(p => p.id !== user?.id)?.name || 'Vendor',
            senderAvatar: conversations.find(c => c.id === selectedChat)?.participants.find(p => p.id !== user?.id)?.avatar,
            content: 'Thank you for your message! I\'ll get back to you shortly with more details.',
            timestamp: new Date().toISOString(),
            type: 'text'
          };

          setMessages(prev => [...prev, vendorResponse]);
          setConversations(prev => prev.map(conv => 
            conv.id === selectedChat 
              ? { ...conv, lastMessage: vendorResponse.content, lastMessageTime: vendorResponse.timestamp }
              : conv
          ));
        }, 2000);
      }
    } catch (error) {
      console.error('Send message error:', error);
      setError('Failed to send message. Please try again.');
      setMessage(messageContent); // Restore message on error
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return diffInMinutes <= 1 ? 'Just now' : `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.participants.some(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.id !== user?.id
    )
  );

  const getOtherParticipant = (conversation: Conversation) => {
    return conversation.participants.find(p => p.id !== user?.id);
  };

  const selectedConversation = conversations.find(conv => conv.id === selectedChat);
  const otherParticipant = selectedConversation ? getOtherParticipant(selectedConversation) : null;

  if (loading) {
    return <LoadingStates type="page" />;
  }

  if (error && conversations.length === 0) {
    return (
      <ErrorStates
        type="loadError"
        navigate={navigate}
        action={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col max-w-md mx-auto">
      {selectedChat ? (
        // Chat View
        <>
          {/* Chat Header */}
          <div className="bg-white border-b border-gray-200 p-4 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedChat(null)}
                className="mr-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>
              
              <div className="relative">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={otherParticipant?.avatar} />
                  <AvatarFallback>{otherParticipant?.name?.slice(0, 2) || 'V'}</AvatarFallback>
                </Avatar>
                {selectedConversation?.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                )}
              </div>

              <div className="flex-1">
                <h3 className="truncate">{otherParticipant?.name || 'Unknown User'}</h3>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="text-xs">
                    {otherParticipant?.role || 'vendor'}
                  </Badge>
                  <p className="text-xs text-muted-foreground">
                    {selectedConversation?.isOnline ? 'Online' : `Last seen ${formatTime(selectedConversation?.updatedAt || '')}`}
                  </p>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button variant="ghost" size="sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </Button>
                <Button variant="ghost" size="sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                  </svg>
                </Button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.952 8.952 0 01-4.906-1.526L3 21l1.526-5.094A8.952 8.952 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
                  </svg>
                </div>
                <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isCurrentUser = msg.senderId === user?.id;
                const showAvatar = !isCurrentUser && (index === 0 || messages[index - 1].senderId !== msg.senderId);
                
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} ${showAvatar ? 'mt-4' : 'mt-1'}`}
                  >
                    <div className={`flex items-end space-x-2 max-w-xs ${isCurrentUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      {!isCurrentUser && showAvatar && (
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={msg.senderAvatar} />
                          <AvatarFallback>{msg.senderName?.slice(0, 1) || 'V'}</AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className={`${!isCurrentUser && !showAvatar ? 'ml-8' : ''}`}>
                        {!isCurrentUser && showAvatar && (
                          <p className="text-xs text-muted-foreground mb-1">{msg.senderName}</p>
                        )}
                        
                        <div
                          className={`rounded-2xl p-3 ${
                            isCurrentUser
                              ? 'clkdit-button-gradient text-white rounded-br-sm'
                              : 'bg-white border border-gray-200 rounded-bl-sm shadow-sm'
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                        </div>
                        
                        <p className={`text-xs text-muted-foreground mt-1 ${
                          isCurrentUser ? 'text-right' : 'text-left'
                        }`}>
                          {formatTime(msg.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-2xl p-3 shadow-sm">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                  <span className="text-xs text-muted-foreground">typing...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="bg-white border-t border-gray-200 p-4 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </Button>
              
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1"
                disabled={sending}
              />
              
              <Button 
                size="sm" 
                onClick={handleSendMessage} 
                disabled={sending || !message.trim()} 
                className="clkdit-button-gradient"
              >
                {sending ? (
                  <div className="w-4 h-4 animate-spin border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </Button>
            </div>
          </div>
        </>
      ) : (
        // Chat List View
        <>
          {/* Header */}
          <div className="bg-white shadow-sm p-6 pb-4 flex-shrink-0">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1>Messages</h1>
                <p className="text-muted-foreground">Chat with your vendors and clients</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate?.('services')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </Button>
            </div>

            {/* Search */}
            <div className="relative mb-6">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input 
                placeholder="Search conversations..." 
                className="pl-10" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 p-4 space-y-3 overflow-y-auto">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-red-800 text-sm">{error}</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={() => window.location.reload()}>
                  Retry
                </Button>
              </div>
            )}

            {filteredConversations.length > 0 ? filteredConversations.map((conversation) => {
              const otherUser = getOtherParticipant(conversation);
              return (
                <Card
                  key={conversation.id}
                  className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setSelectedChat(conversation.id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={otherUser?.avatar} />
                        <AvatarFallback>{otherUser?.name?.slice(0, 2) || 'V'}</AvatarFallback>
                      </Avatar>
                      {conversation.isOnline && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="truncate">{otherUser?.name || 'Unknown User'}</h3>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-muted-foreground">
                            {formatTime(conversation.lastMessageTime)}
                          </span>
                          {conversation.unreadCount > 0 && (
                            <Badge className="bg-clkdit-purple text-white min-w-5 h-5 text-xs rounded-full">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm text-muted-foreground truncate flex-1">
                          {conversation.lastMessage || 'No messages yet'}
                        </p>
                        {otherUser?.role && (
                          <Badge variant="outline" className="text-xs">
                            {otherUser.role}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            }) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.952 8.952 0 01-4.906-1.526L3 21l1.526-5.094A8.952 8.952 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
                  </svg>
                </div>
                <h3 className="mb-2">
                  {searchTerm ? 'No conversations found' : 'No conversations'}
                </h3>
                <p className="text-muted-foreground text-center mb-4">
                  {searchTerm 
                    ? 'Try adjusting your search terms'
                    : 'Start chatting with vendors or clients to see your conversations here.'
                  }
                </p>
                {!searchTerm && (
                  <Button 
                    className="clkdit-button-gradient"
                    onClick={() => navigate?.('services')}
                  >
                    Browse Services
                  </Button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}