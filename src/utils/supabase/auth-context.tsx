import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './client';
import { projectId, publicAnonKey } from './info';

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'vendor' | 'client' | 'admin' | null;
  avatar?: string;
  phone: string;
  location: string;
  businessName?: string;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  session: any | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ data: any; error: any }>;
  signInWithProvider: (provider: 'google' | 'github') => Promise<{ data: any; error: any }>;
  signUp: (email: string, password: string, userData: any) => Promise<{ data: any; error: any }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  session: null,
  loading: true,
  signIn: async () => ({ data: null, error: null }),
  signInWithProvider: async () => ({ data: null, error: null }),
  signUp: async () => ({ data: null, error: null }),
  signOut: async () => {},
  updateProfile: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string, accessToken: string) => {
    // Enhanced validation and security checks
    if (!userId || !accessToken) {
      console.warn('Cannot fetch profile: missing userId or accessToken');
      return null;
    }

    // Validate token format (basic JWT structure check)
    if (!accessToken.includes('.') || accessToken.split('.').length !== 3) {
      console.error('Invalid token format detected');
      return null;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7e25cd44/profile`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-Request-ID': crypto.randomUUID(), // Add request tracking
            'X-Client-Version': '1.0.0'
          },
          signal: controller.signal
        }
      );

      clearTimeout(timeoutId);

      if (response.ok) {
        const profileData = await response.json();
        
        // Validate profile data structure
        if (!profileData || typeof profileData !== 'object' || !profileData.id) {
          console.error('Invalid profile data received');
          return null;
        }

        setProfile(profileData);
        return profileData;
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch profile:', response.status, errorText);
        
        // Handle specific error codes
        if (response.status === 401) {
          console.warn('Token expired, clearing session');
          await supabase.auth.signOut();
        }
        return null;
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.error('Profile fetch timeout');
      } else {
        console.error('Error fetching profile:', error);
      }
      return null;
    }
  };

  const refreshProfile = async () => {
    if (user?.id && session?.access_token) {
      await fetchProfile(user.id, session.access_token);
    } else {
      console.warn('Cannot refresh profile: missing user or session');
    }
  };

  useEffect(() => {
    let mounted = true;

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        
        if (mounted) {
          if (initialSession) {
            setSession(initialSession);
            setUser(initialSession.user);
            await fetchProfile(initialSession.user.id, initialSession.access_token);
          }
          setLoading(false);
        }
      } catch (error) {
        console.error('Error getting initial session:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;

      console.log('Auth state changed:', event, newSession?.user?.email);
      
      if (newSession) {
        setSession(newSession);
        setUser(newSession.user);
        await fetchProfile(newSession.user.id, newSession.access_token);
      } else {
        setSession(null);
        setUser(null);
        setProfile(null);
      }
      
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        return { data: null, error };
      }

      // Profile will be fetched by the auth state change listener
      return { data, error: null };
    } catch (error) {
      console.error('Sign in catch error:', error);
      return { data: null, error };
    } finally {
      setLoading(false);
    }
  };

  const signInWithProvider = async (provider: 'google' | 'github') => {
    try {
      setLoading(true);
      
      // NOTE: Social login requires provider setup in Supabase dashboard
      // Follow instructions at: https://supabase.com/docs/guides/auth/social-login/auth-google
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: `${window.location.origin}`
        }
      });

      if (error) {
        console.error('Social login error:', error);
        return { data: null, error };
      }

      // The auth state change listener will handle the rest
      return { data, error: null };
    } catch (error) {
      console.error('Social login catch error:', error);
      return { data: null, error: { message: 'Social login failed. Please try again or use email/password.' } };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, userData: any = {}) => {
    try {
      setLoading(true);
      
      // Enhanced input validation
      if (!email || !email.includes('@') || email.length < 5) {
        return { data: null, error: { message: 'Please enter a valid email address' } };
      }

      if (!password || password.length < 8) {
        return { data: null, error: { message: 'Password must be at least 8 characters long' } };
      }

      // Sanitize user data to prevent XSS
      const sanitizedUserData = {
        ...userData,
        firstName: userData.firstName?.toString().trim().substring(0, 50) || '',
        lastName: userData.lastName?.toString().trim().substring(0, 50) || '',
        phone: userData.phone?.toString().replace(/[^\d+\-\s()]/g, '').substring(0, 20) || '',
        location: userData.location?.toString().trim().substring(0, 100) || '',
        businessName: userData.businessName?.toString().trim().substring(0, 100) || ''
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      // Create user account via server endpoint
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7e25cd44/auth/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Request-ID': crypto.randomUUID(),
            'X-Client-Version': '1.0.0'
          },
          body: JSON.stringify({
            email: email.toLowerCase().trim(),
            password,
            userData: sanitizedUserData
          }),
          signal: controller.signal
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        return { data: null, error: errorData };
      }

      const signupData = await response.json();
      
      // Now sign in the user
      const signInResult = await signIn(email.toLowerCase().trim(), password);
      return signInResult;
    } catch (error) {
      if (error.name === 'AbortError') {
        return { data: null, error: { message: 'Registration timeout. Please try again.' } };
      }
      console.error('Sign up error:', error);
      return { data: null, error: { message: 'Registration failed. Please try again.' } };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      setSession(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !session?.access_token) {
      throw new Error('No authenticated user');
    }

    try {
      // Sanitize and validate updates
      const sanitizedUpdates = {
        ...updates,
        // Prevent overwriting critical fields
        id: undefined,
        email: undefined,
        createdAt: undefined,
        // Sanitize string fields
        firstName: updates.firstName?.toString().trim().substring(0, 50),
        lastName: updates.lastName?.toString().trim().substring(0, 50),
        phone: updates.phone?.toString().replace(/[^\d+\-\s()]/g, '').substring(0, 20),
        location: updates.location?.toString().trim().substring(0, 100),
        businessName: updates.businessName?.toString().trim().substring(0, 100),
        bio: updates.bio?.toString().trim().substring(0, 500)
      };

      // Remove undefined values
      Object.keys(sanitizedUpdates).forEach(key => {
        if (sanitizedUpdates[key] === undefined) {
          delete sanitizedUpdates[key];
        }
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-7e25cd44/profile`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
            'X-Request-ID': crypto.randomUUID(),
            'X-Client-Version': '1.0.0'
          },
          body: JSON.stringify(sanitizedUpdates),
          signal: controller.signal
        }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update profile: ${response.status} ${errorText}`);
      }

      const updatedProfile = await response.json();
      
      // Validate response
      if (!updatedProfile || typeof updatedProfile !== 'object') {
        throw new Error('Invalid profile data received');
      }

      setProfile(updatedProfile);
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Profile update timeout. Please try again.');
      }
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    session,
    loading,
    signIn,
    signInWithProvider,
    signUp,
    signOut,
    updateProfile,
    refreshProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};