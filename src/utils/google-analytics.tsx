// Google Analytics 4 Integration for CLKDIT
declare global {
  interface Window {
    gtag: (command: string, targetId: string, config?: any) => void;
    dataLayer: any[];
  }
}

export const GA_TRACKING_ID = 'G-L19YGWGP12';
export const GA_API_KEY = 'AIzaSyCaf0PPQtLDp2cLQHcxlDlmGX8xYq7G4DA';

/**
 * Initialize Google Analytics
 */
export const initializeGA = () => {
  // Create and append the GA script
  const script = document.createElement('script');
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
  script.async = true;
  document.head.appendChild(script);

  // Initialize dataLayer and gtag
  window.dataLayer = window.dataLayer || [];
  
  function gtag(...args: any[]) {
    window.dataLayer.push(args);
  }
  
  window.gtag = gtag;
  
  gtag('js', new Date());
  gtag('config', GA_TRACKING_ID, {
    page_title: 'CLKDIT Event Marketplace',
    page_location: window.location.href,
    send_page_view: true
  });

  console.log('Google Analytics initialized:', GA_TRACKING_ID);
};

/**
 * Track page views
 */
export const trackPageView = (pageName: string, userId?: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID, {
      page_title: `CLKDIT - ${pageName}`,
      page_location: window.location.href,
      user_id: userId
    });
    
    window.gtag('event', 'page_view', {
      page_title: `CLKDIT - ${pageName}`,
      page_location: window.location.href,
      user_id: userId
    });
  }
};

/**
 * Track user events
 */
export const trackEvent = (eventName: string, parameters: Record<string, any> = {}) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, {
      event_category: 'CLKDIT_Events',
      event_label: parameters.label || eventName,
      value: parameters.value || 1,
      ...parameters
    });
  }
};

/**
 * Track user registration
 */
export const trackUserRegistration = (userId: string, role: string) => {
  trackEvent('sign_up', {
    method: 'email',
    user_role: role,
    user_id: userId
  });
};

/**
 * Track user login
 */
export const trackUserLogin = (userId: string, role: string) => {
  trackEvent('login', {
    method: 'email', 
    user_role: role,
    user_id: userId
  });
};

/**
 * Track booking creation
 */
export const trackBookingCreated = (bookingId: string, serviceCategory: string, amount: number) => {
  trackEvent('purchase', {
    transaction_id: bookingId,
    value: amount,
    currency: 'PKR',
    items: [{
      item_id: bookingId,
      item_name: 'Event Service Booking',
      item_category: serviceCategory,
      price: amount,
      quantity: 1
    }]
  });
};

/**
 * Track service search
 */
export const trackServiceSearch = (searchTerm: string, category?: string, location?: string) => {
  trackEvent('search', {
    search_term: searchTerm,
    category: category,
    location: location
  });
};

/**
 * Track vendor profile view
 */
export const trackVendorView = (vendorId: string, vendorName: string, category: string) => {
  trackEvent('view_item', {
    item_id: vendorId,
    item_name: vendorName,
    item_category: category,
    content_type: 'vendor_profile'
  });
};

/**
 * Track chat initiation
 */
export const trackChatInitiated = (vendorId: string, serviceId?: string) => {
  trackEvent('chat_started', {
    vendor_id: vendorId,
    service_id: serviceId,
    content_type: 'vendor_communication'
  });
};

/**
 * Track payment initiation
 */
export const trackPaymentInitiated = (bookingId: string, amount: number, method: string) => {
  trackEvent('begin_checkout', {
    currency: 'PKR',
    value: amount,
    booking_id: bookingId,
    payment_method: method
  });
};

/**
 * Track payment completion
 */
export const trackPaymentCompleted = (bookingId: string, amount: number) => {
  trackEvent('purchase_complete', {
    transaction_id: bookingId,
    value: amount,
    currency: 'PKR'
  });
};

/**
 * Track review submission
 */
export const trackReviewSubmitted = (vendorId: string, rating: number, bookingId: string) => {
  trackEvent('review_submitted', {
    vendor_id: vendorId,
    rating: rating,
    booking_id: bookingId
  });
};

/**
 * Track app installation (PWA)
 */
export const trackAppInstall = () => {
  trackEvent('app_install', {
    platform: 'PWA',
    source: 'web_browser'
  });
};

/**
 * Set user properties
 */
export const setUserProperties = (userId: string, properties: Record<string, any>) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_TRACKING_ID, {
      user_id: userId,
      custom_map: properties
    });
  }
};

/**
 * Track errors
 */
export const trackError = (errorMessage: string, errorLocation: string, userId?: string) => {
  trackEvent('exception', {
    description: errorMessage,
    location: errorLocation,
    fatal: false,
    user_id: userId
  });
};

/**
 * Track feature usage
 */
export const trackFeatureUsage = (featureName: string, userId?: string) => {
  trackEvent('feature_used', {
    feature_name: featureName,
    user_id: userId
  });
};

// Auto-initialize GA when the module is imported (only in browser)
if (typeof window !== 'undefined') {
  initializeGA();
}