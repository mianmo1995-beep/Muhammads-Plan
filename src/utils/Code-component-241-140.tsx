// Enhanced Performance Monitoring and Error Tracking for CLKDIT
interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  userId?: string;
  sessionId: string;
  page: string;
}

interface ErrorReport {
  message: string;
  stack?: string;
  userId?: string;
  sessionId: string;
  page: string;
  timestamp: number;
  userAgent: string;
  url: string;
  componentStack?: string;
}

class PerformanceMonitor {
  private sessionId: string;
  private metrics: PerformanceMetric[] = [];
  private errors: ErrorReport[] = [];
  private userId?: string;
  private currentPage: string = '';

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeMonitoring();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeMonitoring() {
    // Monitor page load performance
    if (typeof window !== 'undefined') {
      window.addEventListener('load', () => {
        this.measurePageLoadMetrics();
      });

      // Monitor unhandled errors
      window.addEventListener('error', (event) => {
        this.reportError({
          message: event.message,
          stack: event.error?.stack,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent
        });
      });

      // Monitor unhandled promise rejections
      window.addEventListener('unhandledrejection', (event) => {
        this.reportError({
          message: `Unhandled Promise Rejection: ${event.reason}`,
          stack: event.reason?.stack,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent
        });
      });

      // Monitor network errors
      this.monitorNetworkRequests();
    }
  }

  setUserId(userId: string) {
    this.userId = userId;
  }

  setCurrentPage(page: string) {
    this.currentPage = page;
  }

  private measurePageLoadMetrics() {
    if (typeof window !== 'undefined' && 'performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigation) {
        this.recordMetric('page_load_time', navigation.loadEventEnd - navigation.fetchStart);
        this.recordMetric('dom_content_loaded', navigation.domContentLoadedEventEnd - navigation.fetchStart);
        this.recordMetric('first_contentful_paint', this.getFirstContentfulPaint());
        this.recordMetric('largest_contentful_paint', this.getLargestContentfulPaint());
      }
    }
  }

  private getFirstContentfulPaint(): number {
    if (typeof window !== 'undefined' && 'performance' in window) {
      const paintTiming = performance.getEntriesByType('paint');
      const fcp = paintTiming.find(entry => entry.name === 'first-contentful-paint');
      return fcp ? fcp.startTime : 0;
    }
    return 0;
  }

  private getLargestContentfulPaint(): number {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          resolve(lastEntry.startTime);
        });
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
      } else {
        resolve(0);
      }
    }) as any;
  }

  recordMetric(name: string, value: number) {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      userId: this.userId,
      sessionId: this.sessionId,
      page: this.currentPage
    };

    this.metrics.push(metric);
    
    // Send critical metrics immediately
    if (this.isCriticalMetric(name)) {
      this.sendMetric(metric);
    }
  }

  private isCriticalMetric(name: string): boolean {
    const criticalMetrics = [
      'page_load_time',
      'api_error',
      'auth_failure',
      'payment_error'
    ];
    return criticalMetrics.includes(name);
  }

  reportError(error: Partial<ErrorReport>) {
    const errorReport: ErrorReport = {
      message: error.message || 'Unknown error',
      stack: error.stack,
      userId: this.userId,
      sessionId: this.sessionId,
      page: this.currentPage,
      timestamp: Date.now(),
      userAgent: error.userAgent || navigator.userAgent,
      url: error.url || window.location.href,
      componentStack: error.componentStack
    };

    this.errors.push(errorReport);
    console.error('CLKDIT Error Report:', errorReport);
    
    // Send error report immediately
    this.sendError(errorReport);
  }

  private async sendMetric(metric: PerformanceMetric) {
    try {
      // In production, send to your analytics service
      if (process.env.NODE_ENV === 'production') {
        await fetch('/api/metrics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(metric)
        });
      }
    } catch (error) {
      console.warn('Failed to send performance metric:', error);
    }
  }

  private async sendError(error: ErrorReport) {
    try {
      // In production, send to your error tracking service
      if (process.env.NODE_ENV === 'production') {
        await fetch('/api/errors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(error)
        });
      }
    } catch (err) {
      console.warn('Failed to send error report:', err);
    }
  }

  private monitorNetworkRequests() {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resource = entry as PerformanceResourceTiming;
            
            // Monitor API calls
            if (resource.name.includes('/api/') || resource.name.includes('supabase.co')) {
              this.recordMetric(`api_${resource.name.split('/').pop()}_duration`, resource.duration);
              
              // Check for slow API calls
              if (resource.duration > 5000) {
                this.reportError({
                  message: `Slow API call: ${resource.name}`,
                  timestamp: Date.now(),
                  url: resource.name,
                  userAgent: navigator.userAgent
                });
              }
            }
          }
        }
      });
      
      observer.observe({ entryTypes: ['resource'] });
    }
  }

  measureComponentRender(componentName: string, renderTime: number) {
    this.recordMetric(`component_${componentName}_render`, renderTime);
  }

  measureAsyncOperation(operationName: string, startTime: number) {
    const duration = Date.now() - startTime;
    this.recordMetric(`async_${operationName}_duration`, duration);
    
    // Alert for very slow operations
    if (duration > 10000) {
      this.reportError({
        message: `Slow async operation: ${operationName} took ${duration}ms`,
        timestamp: Date.now(),
        url: window.location.href,
        userAgent: navigator.userAgent
      });
    }
  }

  // User journey tracking
  trackUserAction(action: string, details?: Record<string, any>) {
    this.recordMetric(`user_action_${action}`, 1);
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`User Action: ${action}`, details);
    }
  }

  // Batch send metrics periodically
  startPeriodicReporting(intervalMs: number = 30000) {
    if (typeof window !== 'undefined') {
      setInterval(() => {
        this.flushMetrics();
      }, intervalMs);
    }
  }

  private async flushMetrics() {
    if (this.metrics.length === 0) return;
    
    const metricsToSend = [...this.metrics];
    this.metrics = [];
    
    try {
      if (process.env.NODE_ENV === 'production') {
        await fetch('/api/metrics/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(metricsToSend)
        });
      }
    } catch (error) {
      console.warn('Failed to send batch metrics:', error);
      // Re-add failed metrics
      this.metrics.unshift(...metricsToSend);
    }
  }

  // Get performance summary
  getPerformanceSummary() {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      currentPage: this.currentPage,
      metricsCount: this.metrics.length,
      errorsCount: this.errors.length,
      recentMetrics: this.metrics.slice(-10),
      recentErrors: this.errors.slice(-5)
    };
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for component performance tracking
export function usePerformanceTracking(componentName: string) {
  const startTime = performance.now();
  
  React.useEffect(() => {
    const renderTime = performance.now() - startTime;
    performanceMonitor.measureComponentRender(componentName, renderTime);
  }, [componentName, startTime]);

  return {
    trackUserAction: (action: string, details?: Record<string, any>) => {
      performanceMonitor.trackUserAction(`${componentName}_${action}`, details);
    },
    recordMetric: (name: string, value: number) => {
      performanceMonitor.recordMetric(`${componentName}_${name}`, value);
    }
  };
}

// HOC for component error tracking
export function withErrorTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  return React.forwardRef<any, P>((props, ref) => {
    const errorBoundaryRef = React.useRef<any>();

    React.useEffect(() => {
      const originalConsoleError = console.error;
      console.error = (...args) => {
        if (args[0]?.includes?.(componentName)) {
          performanceMonitor.reportError({
            message: `Component Error in ${componentName}: ${args.join(' ')}`,
            componentStack: componentName,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent
          });
        }
        originalConsoleError.apply(console, args);
      };

      return () => {
        console.error = originalConsoleError;
      };
    }, []);

    return <Component {...props} ref={ref} />;
  });
}

// Performance measurement decorator
export function measurePerformance(target: any, propertyName: string, descriptor: PropertyDescriptor) {
  const method = descriptor.value;

  descriptor.value = function (...args: any[]) {
    const startTime = performance.now();
    const result = method.apply(this, args);

    if (result instanceof Promise) {
      return result.finally(() => {
        const duration = performance.now() - startTime;
        performanceMonitor.recordMetric(`method_${propertyName}_duration`, duration);
      });
    } else {
      const duration = performance.now() - startTime;
      performanceMonitor.recordMetric(`method_${propertyName}_duration`, duration);
      return result;
    }
  };

  return descriptor;
}

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  performanceMonitor.startPeriodicReporting();
  
  // Track page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      performanceMonitor.trackUserAction('page_hidden');
    } else {
      performanceMonitor.trackUserAction('page_visible');
    }
  });
}