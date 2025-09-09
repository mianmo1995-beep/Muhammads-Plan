/**
 * Progressive Web App Utilities
 * Handles PWA installation, updates, and features
 */

import { environment, logger } from './environment';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

class PWAManager {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private serviceWorkerRegistration: ServiceWorkerRegistration | null = null;
  private updateAvailable = false;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    this.setupInstallPrompt();
    this.registerServiceWorker();
    this.setupUpdateDetection();
    this.setupNotifications();
  }

  private setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      logger.info('[PWA] Install prompt available');
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      
      // Dispatch custom event to notify components
      window.dispatchEvent(new CustomEvent('pwa-install-available'));
    });

    window.addEventListener('appinstalled', () => {
      logger.info('[PWA] App installed successfully');
      this.deferredPrompt = null;
      
      // Track installation
      if ('gtag' in window) {
        (window as any).gtag('event', 'pwa_install', {
          event_category: 'engagement'
        });
      }
      
      window.dispatchEvent(new CustomEvent('pwa-installed'));
    });
  }

  private async registerServiceWorker() {
    if ('serviceWorker' in navigator && environment.NODE_ENV === 'production') {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');
        this.serviceWorkerRegistration = registration;
        
        logger.info('[PWA] Service worker registered successfully');

        // Listen for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                logger.info('[PWA] Update available');
                this.updateAvailable = true;
                window.dispatchEvent(new CustomEvent('pwa-update-available'));
              }
            });
          }
        });

        // Handle service worker messages
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data.type === 'CACHE_UPDATED') {
            logger.info('[PWA] Cache updated');
            window.dispatchEvent(new CustomEvent('pwa-cache-updated'));
          }
        });

      } catch (error) {
        logger.error('[PWA] Service worker registration failed:', error);
      }
    } else {
      logger.info('[PWA] Service worker not supported or not in production');
    }
  }

  private setupUpdateDetection() {
    // Check for updates periodically
    setInterval(() => {
      if (this.serviceWorkerRegistration) {
        this.serviceWorkerRegistration.update();
      }
    }, 60000); // Check every minute

    // Check for updates when page becomes visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.serviceWorkerRegistration) {
        this.serviceWorkerRegistration.update();
      }
    });
  }

  private setupNotifications() {
    // Request notification permission if supported
    if ('Notification' in window && 'serviceWorker' in navigator) {
      // Don't request immediately, wait for user interaction
      logger.info('[PWA] Notifications supported');
    }
  }

  // Public methods
  async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) {
      logger.warn('[PWA] No install prompt available');
      return false;
    }

    try {
      await this.deferredPrompt.prompt();
      const choiceResult = await this.deferredPrompt.userChoice;
      
      logger.info('[PWA] Install prompt result:', choiceResult.outcome);
      
      this.deferredPrompt = null;
      return choiceResult.outcome === 'accepted';
    } catch (error) {
      logger.error('[PWA] Install prompt failed:', error);
      return false;
    }
  }

  async activateUpdate(): Promise<void> {
    if (!this.serviceWorkerRegistration || !this.updateAvailable) {
      logger.warn('[PWA] No update available to activate');
      return;
    }

    try {
      const newWorker = this.serviceWorkerRegistration.waiting;
      if (newWorker) {
        newWorker.postMessage({ type: 'SKIP_WAITING' });
        
        // Reload page after activation
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          window.location.reload();
        });
      }
    } catch (error) {
      logger.error('[PWA] Failed to activate update:', error);
    }
  }

  async requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      logger.warn('[PWA] Notifications not supported');
      return 'denied';
    }

    const permission = await Notification.requestPermission();
    logger.info('[PWA] Notification permission:', permission);
    
    return permission;
  }

  async subscribeToPushNotifications(): Promise<PushSubscription | null> {
    if (!this.serviceWorkerRegistration || !('PushManager' in window)) {
      logger.warn('[PWA] Push notifications not supported');
      return null;
    }

    try {
      const subscription = await this.serviceWorkerRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(environment.VAPID_PUBLIC_KEY || '')
      });

      logger.info('[PWA] Push subscription created');
      return subscription;
    } catch (error) {
      logger.error('[PWA] Failed to subscribe to push notifications:', error);
      return null;
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // Status getters
  get isInstallable(): boolean {
    return this.deferredPrompt !== null;
  }

  get isUpdateAvailable(): boolean {
    return this.updateAvailable;
  }

  get isInstalled(): boolean {
    return window.matchMedia('(display-mode: standalone)').matches ||
           (window.navigator as any).standalone === true;
  }

  get isOnline(): boolean {
    return navigator.onLine;
  }

  get hasServiceWorker(): boolean {
    return this.serviceWorkerRegistration !== null;
  }

  // Network status
  getNetworkStatus() {
    const connection = (navigator as any).connection;
    if (connection) {
      return {
        online: navigator.onLine,
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      };
    }
    
    return {
      online: navigator.onLine
    };
  }

  // Storage usage
  async getStorageUsage() {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const estimate = await navigator.storage.estimate();
        return {
          quota: estimate.quota,
          usage: estimate.usage,
          available: estimate.quota ? estimate.quota - (estimate.usage || 0) : 0,
          percentage: estimate.quota && estimate.usage ? 
            Math.round((estimate.usage / estimate.quota) * 100) : 0
        };
      } catch (error) {
        logger.warn('[PWA] Failed to get storage estimate:', error);
      }
    }
    
    return null;
  }

  // Clear cache
  async clearCache(): Promise<void> {
    if ('caches' in window) {
      try {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
        logger.info('[PWA] Cache cleared successfully');
      } catch (error) {
        logger.error('[PWA] Failed to clear cache:', error);
      }
    }
  }
}

// Create singleton instance
export const pwa = new PWAManager();

// React hook for PWA functionality
export function usePWA() {
  const [isInstallable, setIsInstallable] = React.useState(pwa.isInstallable);
  const [isUpdateAvailable, setIsUpdateAvailable] = React.useState(pwa.isUpdateAvailable);
  const [isOnline, setIsOnline] = React.useState(pwa.isOnline);

  React.useEffect(() => {
    const handleInstallAvailable = () => setIsInstallable(true);
    const handleInstalled = () => setIsInstallable(false);
    const handleUpdateAvailable = () => setIsUpdateAvailable(true);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('pwa-install-available', handleInstallAvailable);
    window.addEventListener('pwa-installed', handleInstalled);
    window.addEventListener('pwa-update-available', handleUpdateAvailable);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('pwa-install-available', handleInstallAvailable);
      window.removeEventListener('pwa-installed', handleInstalled);
      window.removeEventListener('pwa-update-available', handleUpdateAvailable);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    isInstallable,
    isUpdateAvailable,
    isInstalled: pwa.isInstalled,
    isOnline,
    hasServiceWorker: pwa.hasServiceWorker,
    promptInstall: pwa.promptInstall.bind(pwa),
    activateUpdate: pwa.activateUpdate.bind(pwa),
    requestNotificationPermission: pwa.requestNotificationPermission.bind(pwa),
    subscribeToPushNotifications: pwa.subscribeToPushNotifications.bind(pwa),
    getNetworkStatus: pwa.getNetworkStatus.bind(pwa),
    getStorageUsage: pwa.getStorageUsage.bind(pwa),
    clearCache: pwa.clearCache.bind(pwa)
  };
}

export default pwa;