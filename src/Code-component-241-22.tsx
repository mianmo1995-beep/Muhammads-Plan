# CLKDIT Environment Configuration Example
# Copy this file to .env and fill in your actual values

# === Required Environment Variables ===

# Supabase Configuration
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# === Server-side Only (DO NOT expose to client) ===
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# === Optional Integrations ===

# Google Analytics
VITE_ANALYTICS_ID=G-XXXXXXXXXX

# Error Tracking (Sentry)
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# Twilio SMS (for notifications)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# Payment Integration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key

# === App Configuration ===
VITE_APP_VERSION=1.0.0
VITE_APP_NAME=CLKDIT
VITE_APP_DOMAIN=clkdit.com
VITE_APP_URL=https://www.clkdit.com

# === Feature Flags ===
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ERROR_TRACKING=true
VITE_ENABLE_PWA=true
VITE_ENABLE_NOTIFICATIONS=true

# === Development ===
NODE_ENV=development
VITE_DEBUG=true