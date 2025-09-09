import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthProvider, useAuth } from './utils/supabase/auth-context';
import { AppProvider } from './utils/app-context';
import MobileNavigation from './components/MobileNavigation';
import LoadingStates from './components/LoadingStates';
import ErrorStates from './components/ErrorStates';
import ErrorBoundary from './components/ErrorBoundary';
import * as Analytics from './utils/google-analytics';
import { performanceMonitor } from './utils/performance-monitoring';

// Import all components directly
import SplashScreen from './components/SplashScreen';
import LoginForm from './components/Auth/LoginForm';
import SignUpForm from './components/Auth/SignUpForm';
import RoleSelection from './components/RoleSelection';
import VendorOnboarding from './components/VendorOnboarding';
import ClientOnboarding from './components/ClientOnboarding';
import VendorDashboard from './components/VendorDashboard';
import ClientDashboard from './components/ClientDashboard';
import ChatInterface from './components/ChatInterface';
import ServiceListings from './components/ServiceListings';
import ServiceDetail from './components/ServiceDetail';
import BlogFeed from './components/BlogFeed';
import BlogDetail from './components/BlogDetail';
import Moodboard from './components/Moodboard';
import PaymentGateway from './components/PaymentGateway';
import Settings from './components/Settings';
import HelpCenter from './components/HelpCenter';
import VendorPortfolio from './components/VendorPortfolio';
import BudgetTracker from './components/BudgetTracker';
import GuestListManager from './components/GuestListManager';
import TaskManager from './components/TaskManager';
import VendorProfile from './components/VendorProfile';
import ServiceCreation from './components/ServiceCreation';
import NotificationCenter from './components/NotificationCenter';
import AdminDashboard from './components/AdminDashboard';
import BookingSystem from './components/BookingSystem';
import ReviewSystem from './components/ReviewSystem';
import HomePage from './components/HomePage';
import ProfileEditor from './components/ProfileEditor';
import AdvancedSearch from './components/AdvancedSearch';
import CalendarIntegration from './components/CalendarIntegration';
import EventManager from './components/EventManager';
import GettingStarted from './components/GettingStarted';

type Page = 
  | 'splash'
  | 'auth'
  | 'login'
  | 'signup'
  | 'home'
  | 'get-started'
  | 'role-selection'
  | 'vendor-onboarding'
  | 'client-onboarding'
  | 'vendor-dashboard'
  | 'client-dashboard'
  | 'admin-dashboard'
  | 'chat'
  | 'services'
  | 'service-detail'
  | 'vendor-profile'
  | 'service-creation'
  | 'booking'
  | 'reviews'
  | 'write-review'
  | 'notifications'
  | 'blog'
  | 'blog-detail'
  | 'moodboard'
  | 'payment'
  | 'settings'
  | 'help'
  | 'timeline'
  | 'budget'
  | 'portfolio'
  | 'guest-list'
  | 'tasks'
  | 'calendar'
  | 'profile-editor'
  | 'advanced-search'
  | 'calendar-integration'
  | 'event-manager';

function AppContent() {
  // ALL HOOKS MUST BE DECLARED FIRST - NO CONDITIONAL HOOKS
  const [currentPage, setCurrentPage] = useState<Page>('splash');
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [loginPromptMessage, setLoginPromptMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  
  const { user, profile, loading, signOut, updateProfile } = useAuth();

  // Optimized navigation handler
  const navigate = useCallback((page: Page) => {
    try {
      setError(null);
      setCurrentPage(page);
      
      // Track page views with Google Analytics
      Analytics.trackPageView(page, user?.id);
      
      // Performance monitoring
      performanceMonitor.setCurrentPage(page);
      performanceMonitor.trackUserAction('navigation', { from: currentPage, to: page });
    } catch (err) {
      console.error('Navigation error:', err);
      setError('Navigation failed. Please try again.');
    }
  }, [currentPage, user]);

  // Consolidated handlers
  const handleLoginPrompt = useCallback((message?: string) => {
    setLoginPromptMessage(message || 'Please sign in to continue');
    setShowLoginPrompt(true);
  }, []);

  const navigateToDashboard = useCallback(() => {
    if (!profile?.role) {
      navigate('get-started');
      return;
    }

    const dashboardRoutes = {
      vendor: 'vendor-dashboard',
      client: 'client-dashboard',
      admin: 'admin-dashboard'
    };
    
    navigate(dashboardRoutes[profile.role] || 'get-started');
  }, [profile?.role, navigate]);

  // Auth handlers
  const handleAuthSuccess = useCallback(() => {
    setError(null);
    setShowLoginPrompt(false);
    setRetryCount(0);
    
    // Track successful login
    if (user && profile) {
      Analytics.trackUserLogin(user.id, profile.role || 'unknown');
    }
  }, [user, profile]);

  const handleOnboardingComplete = useCallback(async () => {
    if (!user || !profile) {
      setError('Unable to complete onboarding. Please try again.');
      return;
    }
    
    try {
      await updateProfile({ onboardingComplete: true });
      setError(null);
      navigateToDashboard();
    } catch (err) {
      console.error('Onboarding completion error:', err);
      setError('Failed to complete onboarding. Please try again.');
    }
  }, [user, profile, updateProfile, navigateToDashboard]);

  const handleSkipToDemo = useCallback((role: 'vendor' | 'client' | 'admin') => {
    try {
      setError(null);
      navigate('get-started');
    } catch (err) {
      console.error('Demo navigation error:', err);
      setError('Demo mode failed to load.');
    }
  }, [navigate]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
      setCurrentPage('get-started');
      setError(null);
    } catch (err) {
      console.error('Sign out error:', err);
      setError('Failed to sign out. Please try again.');
    }
  }, [signOut]);

  // Feature access control with retry logic
  const requireAuth = useCallback((feature: string, targetPage?: Page) => {
    if (!user) {
      handleLoginPrompt(`Please sign in to access ${feature}`);
      return false;
    }
    if (targetPage) {
      navigate(targetPage);
    }
    return true;
  }, [user, handleLoginPrompt, navigate]);

  // Error retry handler
  const handleRetry = useCallback(() => {
    setError(null);
    setRetryCount(prev => prev + 1);
    
    if (retryCount >= 3) {
      setError('Multiple attempts failed. Please refresh the page or contact support.');
      return;
    }
    
    // Retry current operation
    switch (currentPage) {
      case 'login':
      case 'signup':
        // Already handled by form components
        break;
      default:
        window.location.reload();
    }
  }, [retryCount, currentPage]);

  // Computed values
  const showMobileNav = useMemo(() => {
    const nonNavPages = ['splash', 'login', 'signup'];
    return !nonNavPages.includes(currentPage);
  }, [currentPage]);

  const showHomeButton = useMemo(() => {
    const homePages = ['get-started'];
    const excludedPages = ['splash', 'login', 'signup', 'vendor-onboarding', 'client-onboarding'];
    
    return !homePages.includes(currentPage) && !excludedPages.includes(currentPage);
  }, [currentPage]);

  // Enhanced error display
  const errorDisplay = useMemo(() => {
    if (!error) return null;
    
    return (
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 max-w-xs text-center error-toast">
        <div className="flex items-center justify-between">
          <p className="text-sm flex-1">{error}</p>
          <button 
            onClick={() => setError(null)}
            className="ml-2 text-white hover:text-gray-200 flex-shrink-0"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
        {retryCount > 0 && (
          <p className="text-xs mt-1 opacity-75">
            Attempt {retryCount + 1} of 3
          </p>
        )}
      </div>
    );
  }, [error, retryCount]);

  // Enhanced login prompt modal
  const loginPromptModal = useMemo(() => {
    if (!showLoginPrompt) return null;
    
    return (
      <div 
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        aria-describedby="login-modal-description"
      >
        <div className="bg-white rounded-lg p-6 max-w-sm w-full">
          <div className="text-center">
            <div className="w-12 h-12 bg-clkdit-purple/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-clkdit-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 id="login-modal-title" className="text-lg font-medium mb-2">Sign In Required</h3>
            <p id="login-modal-description" className="text-muted-foreground mb-6">{loginPromptMessage}</p>
            <div className="space-y-3">
              <button 
                className="w-full clkdit-button-gradient px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-clkdit-purple focus:ring-offset-2"
                onClick={() => {
                  setShowLoginPrompt(false);
                  navigate('login');
                }}
                aria-describedby="sign-in-description"
              >
                Sign In
                <span id="sign-in-description" className="sr-only">Navigate to sign in page</span>
              </button>
              <button 
                className="w-full px-4 py-2 rounded-lg border hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
                onClick={() => {
                  setShowLoginPrompt(false);
                  navigate('signup');
                }}
                aria-describedby="create-account-description"
              >
                Create Account
                <span id="create-account-description" className="sr-only">Navigate to account creation page</span>
              </button>
              <button 
                className="w-full px-4 py-2 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
                onClick={() => setShowLoginPrompt(false)}
                aria-describedby="continue-browsing-description"
              >
                Continue Browsing
                <span id="continue-browsing-description" className="sr-only">Close this dialog and continue browsing without signing in</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }, [showLoginPrompt, loginPromptMessage, navigate]);

  // Render current page with error boundaries
  const renderCurrentPage = useCallback(() => {
    try {
      switch (currentPage) {
        case 'splash':
          return (
            <ErrorBoundary>
              <SplashScreen onSkipToDemo={handleSkipToDemo} />
            </ErrorBoundary>
          );
        
        case 'login':
          return (
            <ErrorBoundary>
              <LoginForm
                onSuccess={handleAuthSuccess}
                onSignUpClick={() => navigate('signup')}
              />
            </ErrorBoundary>
          );
        
        case 'signup':
          return (
            <ErrorBoundary>
              <SignUpForm
                onSuccess={handleAuthSuccess}
                onLoginClick={() => navigate('login')}
              />
            </ErrorBoundary>
          );
        
        case 'home':
          return (
            <ErrorBoundary>
              <HomePage navigate={navigate} userRole={profile?.role || null} />
            </ErrorBoundary>
          );
        
        case 'get-started':
          return (
            <ErrorBoundary>
              <GettingStarted 
                navigate={navigate} 
                userRole={profile?.role || null}
                onLoginPrompt={() => handleLoginPrompt('Create an account to save your event preferences and contact vendors')}
              />
            </ErrorBoundary>
          );
        
        case 'role-selection':
          return (
            <ErrorBoundary>
              <RoleSelection onRoleSelect={() => {}} />
            </ErrorBoundary>
          );
        
        case 'vendor-onboarding':
          return (
            <ErrorBoundary>
              <VendorOnboarding onComplete={handleOnboardingComplete} />
            </ErrorBoundary>
          );
        
        case 'client-onboarding':
          return (
            <ErrorBoundary>
              <ClientOnboarding onComplete={handleOnboardingComplete} />
            </ErrorBoundary>
          );
        
        case 'vendor-dashboard':
          if (!requireAuth('vendor dashboard')) return null;
          return (
            <ErrorBoundary>
              <VendorDashboard navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'client-dashboard':
          if (!requireAuth('client dashboard')) return null;
          return (
            <ErrorBoundary>
              <ClientDashboard navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'admin-dashboard':
          if (!requireAuth('admin dashboard')) return null;
          return (
            <ErrorBoundary>
              <AdminDashboard navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'event-manager':
          if (!requireAuth('event manager')) return null;
          return (
            <ErrorBoundary>
              <EventManager navigate={navigate} userRole={profile?.role || 'client'} />
            </ErrorBoundary>
          );
        
        case 'chat':
          if (!requireAuth('messaging')) return null;
          return (
            <ErrorBoundary>
              <ChatInterface navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'services':
          return (
            <ErrorBoundary>
              <ServiceListings userRole={profile?.role || null} navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'service-detail':
          return (
            <ErrorBoundary>
              <ServiceDetail navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'vendor-profile':
          return (
            <ErrorBoundary>
              <VendorProfile navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'service-creation':
          if (!requireAuth('service creation')) return null;
          return (
            <ErrorBoundary>
              <ServiceCreation navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'booking':
          if (!requireAuth('booking system')) return null;
          return (
            <ErrorBoundary>
              <BookingSystem navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'reviews':
          return (
            <ErrorBoundary>
              <ReviewSystem navigate={navigate} mode="view" />
            </ErrorBoundary>
          );
        
        case 'write-review':
          if (!requireAuth('writing reviews')) return null;
          return (
            <ErrorBoundary>
              <ReviewSystem navigate={navigate} mode="write" />
            </ErrorBoundary>
          );
        
        case 'notifications':
          if (!requireAuth('notifications')) return null;
          return (
            <ErrorBoundary>
              <NotificationCenter navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'calendar':
        case 'calendar-integration':
          if (!requireAuth('calendar')) return null;
          return (
            <ErrorBoundary>
              <CalendarIntegration navigate={navigate} userRole={profile?.role || 'client'} />
            </ErrorBoundary>
          );
        
        case 'profile-editor':
          if (!requireAuth('profile editing')) return null;
          return (
            <ErrorBoundary>
              <ProfileEditor navigate={navigate} userRole={profile?.role || 'client'} />
            </ErrorBoundary>
          );
        
        case 'advanced-search':
          return (
            <ErrorBoundary>
              <AdvancedSearch navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'blog':
          return (
            <ErrorBoundary>
              <BlogFeed navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'blog-detail':
          return (
            <ErrorBoundary>
              <BlogDetail navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'moodboard':
          if (!requireAuth('moodboards')) return null;
          return (
            <ErrorBoundary>
              <Moodboard navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'payment':
          if (!requireAuth('payments')) return null;
          return (
            <ErrorBoundary>
              <PaymentGateway userRole={profile?.role || null} navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'settings':
          return (
            <ErrorBoundary>
              <Settings navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'help':
          return (
            <ErrorBoundary>
              <HelpCenter navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'timeline':
        case 'tasks':
          if (!requireAuth('task management')) return null;
          return (
            <ErrorBoundary>
              <TaskManager navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'budget':
          if (!requireAuth('budget tracking')) return null;
          return (
            <ErrorBoundary>
              <BudgetTracker navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'portfolio':
          if (!requireAuth('portfolio')) return null;
          return (
            <ErrorBoundary>
              <VendorPortfolio navigate={navigate} />
            </ErrorBoundary>
          );
        
        case 'guest-list':
          if (!requireAuth('guest list management')) return null;
          return (
            <ErrorBoundary>
              <GuestListManager navigate={navigate} />
            </ErrorBoundary>
          );
        
        default:
          return (
            <ErrorStates
              type="notFound"
              navigate={navigate}
              action={() => navigate('get-started')}
            />
          );
      }
    } catch (err) {
      console.error('Page rendering error:', err);
      return (
        <ErrorStates
          type="loadError"
          navigate={navigate}
          action={() => navigate('get-started')}
          showContactSupport={true}
          details={process.env.NODE_ENV === 'development' ? String(err) : undefined}
        />
      );
    }
  }, [currentPage, handleSkipToDemo, handleAuthSuccess, navigate, profile, handleOnboardingComplete, requireAuth]);

  // Initial loading timer
  useEffect(() => {
    if (!loading && isInitialLoading) {
      const timer = setTimeout(() => {
        setIsInitialLoading(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loading, isInitialLoading]);

  // Route after initial loading is complete
  useEffect(() => {
    if (!loading && !isInitialLoading && currentPage === 'splash') {
      // If user is authenticated but incomplete onboarding
      if (user && profile && !profile.onboardingComplete) {
        const onboardingRoutes = {
          vendor: 'vendor-onboarding',
          client: 'client-onboarding', 
          admin: 'admin-dashboard'
        };
        const targetPage = (onboardingRoutes[profile.role] || 'role-selection') as Page;
        setCurrentPage(targetPage);
      } else {
        // For all other cases, go to getting started
        setCurrentPage('get-started');
      }
    }
  }, [loading, isInitialLoading, user, profile]);

  // Enhanced loading state
  if (loading && isInitialLoading && currentPage === 'splash') {
    return <LoadingStates type="app" />;
  }

  // Critical error state
  if (error && !user && currentPage !== 'login' && currentPage !== 'signup' && currentPage !== 'get-started' && retryCount >= 3) {
    return (
      <ErrorStates
        type="serverError"
        navigate={navigate}
        action={() => {
          setError(null);
          setRetryCount(0);
          setCurrentPage('get-started');
        }}
        showContactSupport={true}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto min-h-screen bg-background relative">
        {errorDisplay}
        {loginPromptModal}
        
        {/* Event Planning Button */}
        {showHomeButton && (
          <button
            onClick={() => navigate('get-started')}
            className="fixed-button focus:outline-none focus:ring-2 focus:ring-clkdit-purple focus:ring-offset-2"
            title="Plan Your Event"
            aria-label="Navigate to event planning"
          >
            <svg 
              className="w-6 h-6 text-clkdit-purple" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 4v16m8-8H4" 
              />
            </svg>
            <span className="sr-only">Plan Your Event</span>
          </button>
        )}
        
        {/* Render current page */}
        <main className="relative">
          {renderCurrentPage()}
        </main>
        
        {/* Mobile Navigation */}
        {showMobileNav && (
          <ErrorBoundary fallback={<div className="h-16" />}>
            <MobileNavigation 
              userRole={profile?.role || null} 
              navigate={navigate} 
              currentPage={currentPage}
              onLoginPrompt={() => handleLoginPrompt('Sign in to access all features')}
            />
          </ErrorBoundary>
        )}
        
        {/* Enhanced Debug Info in Development */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed top-4 left-4 bg-black/90 text-white p-3 rounded-lg text-xs z-50 max-w-56 backdrop-blur-sm">
            <div className="space-y-1">
              <div><strong>Page:</strong> {currentPage}</div>
              <div><strong>User:</strong> {user ? 'Logged in' : 'Not logged in'}</div>
              <div><strong>Role:</strong> {profile?.role || 'None'}</div>
              <div><strong>Onboarded:</strong> {profile?.onboardingComplete ? 'Yes' : 'No'}</div>
              <div><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</div>
              <div><strong>Retry:</strong> {retryCount}</div>
              {error && (
                <div className="text-red-300 text-wrap">
                  <strong>Error:</strong> {error.substring(0, 50)}{error.length > 50 ? '...' : ''}
                </div>
              )}
              <div className="pt-2 space-y-1">
                {user && (
                  <button 
                    onClick={handleSignOut}
                    className="w-full text-xs bg-red-600 px-2 py-1 rounded hover:bg-red-700 transition-colors"
                  >
                    Sign Out
                  </button>
                )}
                <button 
                  onClick={handleRetry}
                  className="w-full text-xs bg-blue-600 px-2 py-1 rounded hover:bg-blue-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // In production, send to error tracking service
        console.error('App-level error:', { error, errorInfo });
      }}
    >
      <AuthProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}