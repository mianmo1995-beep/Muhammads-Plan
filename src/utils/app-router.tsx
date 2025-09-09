import React from 'react';
import { type Page } from './types';

// Import all components
import SplashScreen from '../components/SplashScreen';
import LoginForm from '../components/Auth/LoginForm';
import SignUpForm from '../components/Auth/SignUpForm';
import RoleSelection from '../components/RoleSelection';
import VendorOnboarding from '../components/VendorOnboarding';
import ClientOnboarding from '../components/ClientOnboarding';
import VendorDashboard from '../components/VendorDashboard';
import ClientDashboard from '../components/ClientDashboard';
import ChatInterface from '../components/ChatInterface';
import ServiceListings from '../components/ServiceListings';
import ServiceDetail from '../components/ServiceDetail';
import BlogFeed from '../components/BlogFeed';
import BlogDetail from '../components/BlogDetail';
import Moodboard from '../components/Moodboard';
import PaymentGateway from '../components/PaymentGateway';
import Settings from '../components/Settings';
import HelpCenter from '../components/HelpCenter';
import VendorPortfolio from '../components/VendorPortfolio';
import BudgetTracker from '../components/BudgetTracker';
import GuestListManager from '../components/GuestListManager';
import TaskManager from '../components/TaskManager';
import VendorProfile from '../components/VendorProfile';
import ServiceCreation from '../components/ServiceCreation';
import NotificationCenter from '../components/NotificationCenter';
import AdminDashboard from '../components/AdminDashboard';
import BookingSystem from '../components/BookingSystem';
import ReviewSystem from '../components/ReviewSystem';
import HomePage from '../components/HomePage';
import ProfileEditor from '../components/ProfileEditor';
import AdvancedSearch from '../components/AdvancedSearch';
import CalendarIntegration from '../components/CalendarIntegration';
import EventManager from '../components/EventManager';
import ErrorStates from '../components/ErrorStates';

export interface RouteConfig {
  component: React.ComponentType<any>;
  requiresAuth?: boolean;
  allowedRoles?: ('vendor' | 'client' | 'admin')[];
  requiresOnboarding?: boolean;
}

export const routes: Record<Page, RouteConfig> = {
  'splash': {
    component: SplashScreen,
    requiresAuth: false
  },
  'auth': {
    component: LoginForm,
    requiresAuth: false
  },
  'login': {
    component: LoginForm,
    requiresAuth: false
  },
  'signup': {
    component: SignUpForm,
    requiresAuth: false
  },
  'home': {
    component: HomePage,
    requiresAuth: false
  },
  'role-selection': {
    component: RoleSelection,
    requiresAuth: true,
    requiresOnboarding: false
  },
  'vendor-onboarding': {
    component: VendorOnboarding,
    requiresAuth: true,
    allowedRoles: ['vendor'],
    requiresOnboarding: false
  },
  'client-onboarding': {
    component: ClientOnboarding,
    requiresAuth: true,
    allowedRoles: ['client'],
    requiresOnboarding: false
  },
  'vendor-dashboard': {
    component: VendorDashboard,
    requiresAuth: true,
    allowedRoles: ['vendor'],
    requiresOnboarding: true
  },
  'client-dashboard': {
    component: ClientDashboard,
    requiresAuth: true,
    allowedRoles: ['client'],
    requiresOnboarding: true
  },
  'admin-dashboard': {
    component: AdminDashboard,
    requiresAuth: true,
    allowedRoles: ['admin'],
    requiresOnboarding: true
  },
  'event-manager': {
    component: EventManager,
    requiresAuth: true,
    allowedRoles: ['client', 'admin'],
    requiresOnboarding: true
  },
  'chat': {
    component: ChatInterface,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'services': {
    component: ServiceListings,
    requiresAuth: false
  },
  'service-detail': {
    component: ServiceDetail,
    requiresAuth: false
  },
  'vendor-profile': {
    component: VendorProfile,
    requiresAuth: false
  },
  'service-creation': {
    component: ServiceCreation,
    requiresAuth: true,
    allowedRoles: ['vendor'],
    requiresOnboarding: true
  },
  'booking': {
    component: BookingSystem,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'reviews': {
    component: ReviewSystem,
    requiresAuth: false
  },
  'write-review': {
    component: ReviewSystem,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'notifications': {
    component: NotificationCenter,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'blog': {
    component: BlogFeed,
    requiresAuth: false
  },
  'blog-detail': {
    component: BlogDetail,
    requiresAuth: false
  },
  'moodboard': {
    component: Moodboard,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'payment': {
    component: PaymentGateway,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'settings': {
    component: Settings,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'help': {
    component: HelpCenter,
    requiresAuth: false
  },
  'timeline': {
    component: TaskManager,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'budget': {
    component: BudgetTracker,
    requiresAuth: true,
    allowedRoles: ['client'],
    requiresOnboarding: true
  },
  'portfolio': {
    component: VendorPortfolio,
    requiresAuth: true,
    allowedRoles: ['vendor'],
    requiresOnboarding: true
  },
  'guest-list': {
    component: GuestListManager,
    requiresAuth: true,
    allowedRoles: ['client'],
    requiresOnboarding: true
  },
  'tasks': {
    component: TaskManager,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'calendar': {
    component: CalendarIntegration,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'profile-editor': {
    component: ProfileEditor,
    requiresAuth: true,
    requiresOnboarding: true
  },
  'advanced-search': {
    component: AdvancedSearch,
    requiresAuth: false
  },
  'calendar-integration': {
    component: CalendarIntegration,
    requiresAuth: true,
    requiresOnboarding: true
  }
};

export function getDefaultRoute(userRole: string | null, onboardingComplete: boolean): Page {
  if (!userRole || !onboardingComplete) {
    return 'home';
  }

  switch (userRole) {
    case 'vendor':
      return 'vendor-dashboard';
    case 'client':
      return 'client-dashboard';
    case 'admin':
      return 'admin-dashboard';
    default:
      return 'home';
  }
}

export function renderRoute(
  page: Page, 
  props: {
    navigate: (page: Page) => void;
    handleSkipToDemo?: (role: 'vendor' | 'client' | 'admin') => void;
    handleAuthSuccess?: () => void;
    handleOnboardingComplete?: () => void;
    profile?: any;
    user?: any;
  }
): React.ReactElement {
  const route = routes[page];
  if (!route) {
    return (
      <ErrorStates
        type="notFound"
        navigate={props.navigate}
        action={() => {
          const defaultRoute = getDefaultRoute(props.profile?.role, props.profile?.onboardingComplete);
          props.navigate(defaultRoute);
        }}
      />
    );
  }

  const Component = route.component;

  // Handle special cases with specific props
  switch (page) {
    case 'splash':
      return <Component onSkipToDemo={props.handleSkipToDemo} />;
    
    case 'login':
      return (
        <Component
          onSuccess={props.handleAuthSuccess}
          onSignUpClick={() => props.navigate('signup')}
        />
      );
    
    case 'signup':
      return (
        <Component
          onSuccess={props.handleAuthSuccess}
          onLoginClick={() => props.navigate('login')}
        />
      );
    
    case 'home':
      return <Component navigate={props.navigate} userRole={props.profile?.role || null} />;
    
    case 'role-selection':
      return <Component onRoleSelect={() => {}} />;
    
    case 'vendor-onboarding':
      return <Component onComplete={props.handleOnboardingComplete} />;
    
    case 'client-onboarding':
      return <Component onComplete={props.handleOnboardingComplete} />;
    
    case 'event-manager':
      return <Component navigate={props.navigate} userRole={props.profile?.role || 'client'} />;
    
    case 'services':
      return <Component userRole={props.profile?.role || null} navigate={props.navigate} />;
    
    case 'payment':
      return <Component userRole={props.profile?.role || null} navigate={props.navigate} />;
    
    case 'reviews':
      return <Component navigate={props.navigate} mode="view" />;
    
    case 'write-review':
      return <Component navigate={props.navigate} mode="write" />;
    
    case 'calendar':
    case 'calendar-integration':
      return <Component navigate={props.navigate} userRole={props.profile?.role || 'client'} />;
    
    case 'profile-editor':
      return <Component navigate={props.navigate} userRole={props.profile?.role || 'client'} />;
    
    default:
      return <Component navigate={props.navigate} />;
  }
}