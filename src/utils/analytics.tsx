/**
 * Analytics and User Tracking
 * Privacy-conscious analytics implementation
 */

import { environment, isProduction } from './environment';

interface AnalyticsEvent {
  event: string;
  category?: string;
  label?: string;
  value?: number;
  custom?: Record<string, any>;
}

interface UserProperties {
  userRole?: 'vendor' | 'client' | 'admin';
  hasCompletedOnboarding?: boolean;
  signupDate?: string;
  lastActiveDate?: string;
}

class Analytics {
  private isInitialized = false;
  private queue: AnalyticsEvent[] = [];
  private sessionId: string;
  private userId?: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initialize();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async initialize() {
    if (!isProduction || !environment.ANALYTICS_ID) {
      console.log('[Analytics] Running in development mode or no analytics ID');
      return;
    }

    try {
      // Initialize Google Analytics 4 or similar
      if (environment.ANALYTICS_ID) {
        await this.initializeGA4();
      }

      this.isInitialized = true;
      this.flushQueue();
    } catch (error) {
      console.warn('[Analytics] Failed to initialize:', error);
    }
  }

  private async initializeGA4() {
    // Load GA4 script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${environment.ANALYTICS_ID}`;
    document.head.appendChild(script);

    return new Promise<void>((resolve) => {
      script.onload = () => {
        // Initialize gtag
        (window as any).dataLayer = (window as any).dataLayer || [];
        (window as any).gtag = function() {
          (window as any).dataLayer.push(arguments);
        };

        (window as any).gtag('js', new Date());
        (window as any).gtag('config', environment.ANALYTICS_ID, {
          anonymize_ip: true,
          allow_google_signals: false,
          allow_ad_personalization_signals: false
        });

        resolve();
      };
    });
  }

  private flushQueue() {
    if (!this.isInitialized) return;

    while (this.queue.length > 0) {
      const event = this.queue.shift()!;
      this.sendEvent(event);
    }
  }

  private sendEvent(event: AnalyticsEvent) {
    if (!this.isInitialized) {
      this.queue.push(event);
      return;
    }

    try {
      // Send to Google Analytics
      if (environment.ANALYTICS_ID && (window as any).gtag) {
        (window as any).gtag('event', event.event, {
          event_category: event.category,
          event_label: event.label,
          value: event.value,
          custom_map: event.custom,
          session_id: this.sessionId,
          user_id: this.userId
        });
      }

      // Development logging
      if (!isProduction) {
        console.log('[Analytics] Event:', event);
      }
    } catch (error) {
      console.warn('[Analytics] Failed to send event:', error);
    }
  }

  // Public methods
  setUserId(userId: string) {
    this.userId = userId;
    
    if (this.isInitialized && (window as any).gtag) {
      (window as any).gtag('config', environment.ANALYTICS_ID, {
        user_id: userId
      });
    }
  }

  setUserProperties(properties: UserProperties) {
    if (this.isInitialized && (window as any).gtag) {
      (window as any).gtag('set', properties);
    }
  }

  track(event: string, properties?: Omit<AnalyticsEvent, 'event'>) {
    this.sendEvent({
      event,
      ...properties
    });
  }

  // Predefined events for common actions
  trackPageView(page: string) {
    this.track('page_view', {
      category: 'navigation',
      label: page,
      custom: {
        page_title: document.title,
        page_location: window.location.href
      }
    });
  }

  trackUserSignup(method: string, userRole: string) {
    this.track('sign_up', {
      category: 'auth',
      label: method,
      custom: {
        user_role: userRole
      }
    });
  }

  trackUserLogin(method: string) {
    this.track('login', {
      category: 'auth',
      label: method
    });
  }

  trackServiceView(serviceId: string, category: string) {
    this.track('view_item', {
      category: 'marketplace',
      label: 'service_view',
      custom: {
        item_id: serviceId,
        item_category: category
      }
    });
  }

  trackServiceContact(serviceId: string, vendorId: string) {
    this.track('contact_vendor', {
      category: 'marketplace',
      label: 'service_contact',
      custom: {
        service_id: serviceId,
        vendor_id: vendorId
      }
    });
  }

  trackEventCreation(eventType: string) {
    this.track('create_event', {
      category: 'event_planning',
      label: eventType
    });
  }

  trackBookingInitiated(serviceId: string, value?: number) {
    this.track('begin_checkout', {
      category: 'booking',
      label: 'booking_initiated',
      value,
      custom: {
        service_id: serviceId
      }
    });
  }

  trackBookingCompleted(serviceId: string, value: number) {
    this.track('purchase', {
      category: 'booking',
      label: 'booking_completed',
      value,
      custom: {
        service_id: serviceId,
        currency: 'USD'
      }
    });
  }

  trackError(error: string, context?: string) {
    this.track('exception', {
      category: 'error',
      label: error,
      custom: {
        context,
        user_agent: navigator.userAgent,
        timestamp: new Date().toISOString()
      }
    });
  }

  trackFeatureUsage(feature: string, action: string) {
    this.track('feature_usage', {
      category: 'engagement',
      label: `${feature}_${action}`
    });
  }

  trackSearchQuery(query: string, category?: string, resultsCount?: number) {
    this.track('search', {
      category: 'marketplace',
      label: 'search_query',
      value: resultsCount,
      custom: {
        search_term: query,
        search_category: category
      }
    });
  }
}

// Create singleton instance
export const analytics = new Analytics();

// React hook for analytics
export function useAnalytics() {
  return {
    track: analytics.track.bind(analytics),
    trackPageView: analytics.trackPageView.bind(analytics),
    trackUserSignup: analytics.trackUserSignup.bind(analytics),
    trackUserLogin: analytics.trackUserLogin.bind(analytics),
    trackServiceView: analytics.trackServiceView.bind(analytics),
    trackServiceContact: analytics.trackServiceContact.bind(analytics),
    trackEventCreation: analytics.trackEventCreation.bind(analytics),
    trackBookingInitiated: analytics.trackBookingInitiated.bind(analytics),
    trackBookingCompleted: analytics.trackBookingCompleted.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    trackFeatureUsage: analytics.trackFeatureUsage.bind(analytics),
    trackSearchQuery: analytics.trackSearchQuery.bind(analytics),
    setUserId: analytics.setUserId.bind(analytics),
    setUserProperties: analytics.setUserProperties.bind(analytics)
  };
}

// Export for manual usage
export default analytics;