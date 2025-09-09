/**
 * Environment Configuration and Validation
 * Ensures all required environment variables are available
 */

interface Environment {
  NODE_ENV: 'development' | 'production' | 'test';
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY?: string; // Only available server-side
  APP_VERSION: string;
  APP_BUILD_TIME: string;
  ANALYTICS_ID?: string;
  SENTRY_DSN?: string;
  STRIPE_PUBLISHABLE_KEY?: string;
}

class EnvironmentError extends Error {
  constructor(message: string, public missingVars: string[]) {
    super(message);
    this.name = 'EnvironmentError';
  }
}

function validateEnvironment(): Environment {
  const requiredClientVars = [
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY'
  ];

  const missingVars: string[] = [];
  
  // Check required client-side variables
  requiredClientVars.forEach(varName => {
    if (!process.env[varName] && !import.meta.env?.[`VITE_${varName}`]) {
      missingVars.push(varName);
    }
  });

  if (missingVars.length > 0) {
    throw new EnvironmentError(
      `Missing required environment variables: ${missingVars.join(', ')}`,
      missingVars
    );
  }

  // Get environment variables with fallbacks
  const getEnvVar = (name: string, fallback?: string): string => {
    return process.env[name] || 
           import.meta.env?.[`VITE_${name}`] || 
           fallback || '';
  };

  return {
    NODE_ENV: (process.env.NODE_ENV as Environment['NODE_ENV']) || 'development',
    SUPABASE_URL: getEnvVar('SUPABASE_URL'),
    SUPABASE_ANON_KEY: getEnvVar('SUPABASE_ANON_KEY'),
    SUPABASE_SERVICE_ROLE_KEY: getEnvVar('SUPABASE_SERVICE_ROLE_KEY'), // Server-side only
    APP_VERSION: getEnvVar('APP_VERSION', '1.0.0'),
    APP_BUILD_TIME: getEnvVar('APP_BUILD_TIME', new Date().toISOString()),
    ANALYTICS_ID: getEnvVar('ANALYTICS_ID'),
    SENTRY_DSN: getEnvVar('SENTRY_DSN'),
    STRIPE_PUBLISHABLE_KEY: getEnvVar('STRIPE_PUBLISHABLE_KEY')
  };
}

// Validate environment on module load
let env: Environment;
try {
  env = validateEnvironment();
} catch (error) {
  if (error instanceof EnvironmentError) {
    console.error('Environment validation failed:', error.message);
    console.error('Missing variables:', error.missingVars);
    
    // In development, show user-friendly error
    if (process.env.NODE_ENV === 'development') {
      document.body.innerHTML = `
        <div style="
          display: flex; 
          justify-content: center; 
          align-items: center; 
          height: 100vh; 
          font-family: system-ui; 
          background: #fef2f2; 
          color: #dc2626;
          text-align: center;
          padding: 2rem;
        ">
          <div>
            <h1>Environment Configuration Error</h1>
            <p>Missing required environment variables:</p>
            <ul style="text-align: left; display: inline-block;">
              ${error.missingVars.map(v => `<li>${v}</li>`).join('')}
            </ul>
            <p>Please check your .env file and restart the development server.</p>
          </div>
        </div>
      `;
      throw error;
    }
  }
  
  // Fallback environment for production
  env = {
    NODE_ENV: 'production',
    SUPABASE_URL: '',
    SUPABASE_ANON_KEY: '',
    APP_VERSION: '1.0.0',
    APP_BUILD_TIME: new Date().toISOString()
  };
}

export const environment = env;

// Environment checks
export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';

// Feature flags based on environment
export const features = {
  analytics: !!env.ANALYTICS_ID && isProduction,
  errorTracking: !!env.SENTRY_DSN,
  payments: !!env.STRIPE_PUBLISHABLE_KEY,
  debugging: isDevelopment
};

// Logging utility that respects environment
export const logger = {
  debug: (...args: any[]) => {
    if (isDevelopment) console.debug('[CLKDIT]', ...args);
  },
  info: (...args: any[]) => {
    console.info('[CLKDIT]', ...args);
  },
  warn: (...args: any[]) => {
    console.warn('[CLKDIT]', ...args);
  },
  error: (...args: any[]) => {
    console.error('[CLKDIT]', ...args);
    
    // In production, send to error tracking service
    if (isProduction && env.SENTRY_DSN) {
      // TODO: Integrate with Sentry or similar service
    }
  }
};

// Build info for debugging
export const buildInfo = {
  version: env.APP_VERSION,
  buildTime: env.APP_BUILD_TIME,
  environment: env.NODE_ENV,
  features: Object.entries(features)
    .filter(([, enabled]) => enabled)
    .map(([name]) => name)
};

// Export for debugging in development
if (isDevelopment) {
  (window as any).__CLKDIT_ENV__ = env;
  (window as any).__CLKDIT_BUILD__ = buildInfo;
}