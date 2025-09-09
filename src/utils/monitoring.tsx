/**
 * Application Monitoring and Performance Tracking
 * Real-time monitoring of app health and performance
 */

import { environment, isProduction, logger } from './environment';
import { analytics } from './analytics';

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  context?: Record<string, any>;
}

interface ErrorReport {
  message: string;
  stack?: string;
  url: string;
  line?: number;
  column?: number;
  timestamp: number;
  userId?: string;
  sessionId: string;
  userAgent: string;
  context?: Record<string, any>;
}

class AppMonitoring {
  private sessionId: string;
  private userId?: string;
  private performanceObserver?: PerformanceObserver;
  private errorBuffer: ErrorReport[] = [];
  private maxBufferSize = 50;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initialize();
  }

  private generateSessionId(): string {
    return `monitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initialize() {
    this.setupErrorHandling();
    this.setupPerformanceMonitoring();
    this.setupNavigationTiming();
    this.setupResourceTiming();
    this.setupLongTaskMonitoring();
  }

  private setupErrorHandling() {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.reportError({
        message: event.message,
        stack: event.error?.stack,
        url: event.filename || window.location.href,
        line: event.lineno,
        column: event.colno,
        timestamp: Date.now(),
        userId: this.userId,
        sessionId: this.sessionId,
        userAgent: navigator.userAgent,
        context: {
          type: 'javascript_error',
          error_type: event.error?.name || 'Error'
        }
      });
    });

    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      this.reportError({
        message: `Unhandled Promise Rejection: ${event.reason}`,
        stack: event.reason?.stack,
        url: window.location.href,
        timestamp: Date.now(),
        userId: this.userId,
        sessionId: this.sessionId,
        userAgent: navigator.userAgent,
        context: {
          type: 'promise_rejection',
          reason: String(event.reason)
        }
      });
    });
  }

  private setupPerformanceMonitoring() {
    if ('PerformanceObserver' in window) {
      // Monitor Core Web Vitals
      this.observeWebVitals();
      
      // Monitor navigation timing
      this.observeNavigationTiming();
      
      // Monitor resource loading
      this.observeResourceTiming();
    }
  }

  private observeWebVitals() {
    try {
      // Largest Contentful Paint (LCP)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        
        this.reportMetric({
          name: 'LCP',
          value: lastEntry.startTime,
          timestamp: Date.now(),
          context: {
            element: (lastEntry as any).element?.tagName || 'unknown',
            url: (lastEntry as any).url || 'unknown'
          }
        });
      }).observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay (FID)
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.reportMetric({
            name: 'FID',
            value: (entry as any).processingStart - entry.startTime,
            timestamp: Date.now(),
            context: {
              event_type: (entry as any).name
            }
          });
        }
      }).observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift (CLS)
      let clsValue = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        }
        
        // Report CLS periodically
        setTimeout(() => {
          this.reportMetric({
            name: 'CLS',
            value: clsValue,
            timestamp: Date.now()
          });
        }, 5000);
      }).observe({ entryTypes: ['layout-shift'] });

    } catch (error) {
      logger.warn('Failed to observe Web Vitals:', error);
    }
  }

  private observeNavigationTiming() {
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const navigationEntry = entry as PerformanceNavigationTiming;
          
          this.reportMetric({
            name: 'page_load_time',
            value: navigationEntry.loadEventEnd - navigationEntry.navigationStart,
            timestamp: Date.now(),
            context: {
              dom_content_loaded: navigationEntry.domContentLoadedEventEnd - navigationEntry.navigationStart,
              first_paint: navigationEntry.responseEnd - navigationEntry.requestStart,
              navigation_type: navigationEntry.type
            }
          });
        }
      }).observe({ entryTypes: ['navigation'] });
    } catch (error) {
      logger.warn('Failed to observe navigation timing:', error);
    }
  }

  private observeResourceTiming() {
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const resourceEntry = entry as PerformanceResourceTiming;
          
          // Only report slow resources (>1000ms)
          const duration = resourceEntry.responseEnd - resourceEntry.startTime;
          if (duration > 1000) {
            this.reportMetric({
              name: 'slow_resource',
              value: duration,
              timestamp: Date.now(),
              context: {
                resource_name: resourceEntry.name,
                resource_type: resourceEntry.initiatorType,
                transfer_size: resourceEntry.transferSize
              }
            });
          }
        }
      }).observe({ entryTypes: ['resource'] });
    } catch (error) {
      logger.warn('Failed to observe resource timing:', error);
    }
  }

  private observeLongTasks() {
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          this.reportMetric({
            name: 'long_task',
            value: entry.duration,
            timestamp: Date.now(),
            context: {
              task_start: entry.startTime,
              task_end: entry.startTime + entry.duration
            }
          });
        }
      }).observe({ entryTypes: ['longtask'] });
    } catch (error) {
      logger.warn('Failed to observe long tasks:', error);
    }
  }

  private setupNavigationTiming() {
    // Report page load performance
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        if (perfData) {
          this.reportMetric({
            name: 'page_load_complete',
            value: perfData.loadEventEnd - perfData.navigationStart,
            timestamp: Date.now(),
            context: {
              dns_time: perfData.domainLookupEnd - perfData.domainLookupStart,
              tcp_time: perfData.connectEnd - perfData.connectStart,
              ssl_time: perfData.connectEnd - perfData.secureConnectionStart,
              ttfb: perfData.responseStart - perfData.requestStart,
              download_time: perfData.responseEnd - perfData.responseStart,
              dom_processing: perfData.domContentLoadedEventEnd - perfData.responseEnd
            }
          });
        }
      }, 0);
    });
  }

  private setupResourceTiming() {
    // Monitor failed resource loads
    window.addEventListener('error', (event) => {
      if (event.target && event.target !== window) {
        const target = event.target as HTMLElement;
        const resourceType = target.tagName?.toLowerCase();
        const resourceUrl = (target as any).src || (target as any).href;
        
        this.reportError({
          message: `Failed to load ${resourceType}: ${resourceUrl}`,
          url: window.location.href,
          timestamp: Date.now(),
          userId: this.userId,
          sessionId: this.sessionId,
          userAgent: navigator.userAgent,
          context: {
            type: 'resource_error',
            resource_type: resourceType,
            resource_url: resourceUrl
          }
        });
      }
    }, true);
  }

  private setupLongTaskMonitoring() {
    this.observeLongTasks();
  }

  private reportError(error: ErrorReport) {
    // Add to buffer
    this.errorBuffer.push(error);
    
    // Trim buffer if too large
    if (this.errorBuffer.length > this.maxBufferSize) {
      this.errorBuffer = this.errorBuffer.slice(-this.maxBufferSize);
    }

    // Log error
    logger.error('Application Error:', error);

    // Track in analytics
    analytics.trackError(error.message, error.context?.type);

    // Send to monitoring service in production
    if (isProduction && environment.SENTRY_DSN) {
      this.sendToMonitoringService(error);
    }
  }

  private reportMetric(metric: PerformanceMetric) {
    // Log metric in development
    logger.debug('Performance Metric:', metric);

    // Track performance issues in analytics
    if (metric.name === 'LCP' && metric.value > 2500) {
      analytics.track('performance_issue', {
        category: 'core_web_vitals',
        label: 'poor_lcp',
        value: metric.value
      });
    }

    if (metric.name === 'FID' && metric.value > 100) {
      analytics.track('performance_issue', {
        category: 'core_web_vitals',
        label: 'poor_fid',
        value: metric.value
      });
    }

    if (metric.name === 'CLS' && metric.value > 0.1) {
      analytics.track('performance_issue', {
        category: 'core_web_vitals',
        label: 'poor_cls',
        value: metric.value
      });
    }

    // Send to monitoring service in production
    if (isProduction) {
      this.sendMetricToService(metric);
    }
  }

  private async sendToMonitoringService(error: ErrorReport) {
    try {
      // TODO: Integrate with Sentry, LogRocket, or similar service
      // Example: Sentry.captureException(error);
      
      // For now, send to console in production
      console.error('[MONITORING] Error reported:', {
        message: error.message,
        timestamp: new Date(error.timestamp).toISOString(),
        context: error.context
      });
    } catch (sendError) {
      logger.warn('Failed to send error to monitoring service:', sendError);
    }
  }

  private async sendMetricToService(metric: PerformanceMetric) {
    try {
      // TODO: Send to performance monitoring service
      // Example: DataDog, New Relic, etc.
      
      if (metric.value > 1000) { // Only log significant metrics
        logger.info('[MONITORING] Performance metric:', {
          name: metric.name,
          value: metric.value,
          timestamp: new Date(metric.timestamp).toISOString()
        });
      }
    } catch (sendError) {
      logger.warn('Failed to send metric to monitoring service:', sendError);
    }
  }

  // Public methods
  setUserId(userId: string) {
    this.userId = userId;
  }

  reportCustomError(message: string, context?: Record<string, any>) {
    this.reportError({
      message,
      url: window.location.href,
      timestamp: Date.now(),
      userId: this.userId,
      sessionId: this.sessionId,
      userAgent: navigator.userAgent,
      context: {
        type: 'custom_error',
        ...context
      }
    });
  }

  reportCustomMetric(name: string, value: number, context?: Record<string, any>) {
    this.reportMetric({
      name,
      value,
      timestamp: Date.now(),
      context
    });
  }

  getErrorSummary() {
    return {
      totalErrors: this.errorBuffer.length,
      recentErrors: this.errorBuffer.slice(-10),
      sessionId: this.sessionId
    };
  }

  // Memory usage monitoring
  getMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit,
        percentage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
      };
    }
    return null;
  }

  // Connection monitoring
  getConnectionInfo() {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      return {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      };
    }
    return null;
  }
}

// Create singleton instance
export const monitoring = new AppMonitoring();

// React hook for monitoring
export function useMonitoring() {
  return {
    reportError: monitoring.reportCustomError.bind(monitoring),
    reportMetric: monitoring.reportCustomMetric.bind(monitoring),
    getErrorSummary: monitoring.getErrorSummary.bind(monitoring),
    getMemoryUsage: monitoring.getMemoryUsage.bind(monitoring),
    getConnectionInfo: monitoring.getConnectionInfo.bind(monitoring),
    setUserId: monitoring.setUserId.bind(monitoring)
  };
}

export default monitoring;