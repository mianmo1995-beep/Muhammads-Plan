# CLKDIT Supabase Backend Documentation

## Overview
CLKDIT includes complete Supabase integration with authentication, real-time features, and backend data management. This document explains the current implementation and maintenance guidelines.

## Production Status ✅
- **Authentication**: Fully implemented with social login support
- **Database**: Complete KV store implementation with all CRUD operations  
- **Real-time**: Chat system and notifications working
- **Security**: JWT validation, role-based access control
- **API**: All endpoints implemented and tested

## Environment Configuration ✅

The following variables are configured and working in production:

- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anonymous/public key  
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (with elevated permissions)
- `SUPABASE_DB_URL` - Your Supabase database connection string

## Architecture

### 1. Three-Tier Architecture
```
Frontend (React) → Backend (Hono Server) → Database (Supabase + KV Store)
```

### 2. Authentication Flow
- **Sign Up**: Creates user in Supabase Auth + profile in KV store
- **Sign In**: Authenticates via Supabase Auth
- **Session Management**: Automatic token refresh and state management
- **Social Login**: Google and GitHub OAuth integration

### 3. Data Storage
- **User Profiles**: Stored in KV store with key pattern `profile:{userId}`
- **Services**: Stored with pattern `service:{serviceId}`
- **Bookings**: Multi-key storage for efficient querying
- **Messages**: Real-time chat with conversation threading
- **Reviews**: Linked to bookings for verification

## API Endpoints

### Authentication
- `POST /make-server-7e25cd44/auth/signup` - Create new user account
- User login/logout handled by Supabase Auth client-side

### Profile Management
- `GET /make-server-7e25cd44/profile/:userId` - Get user profile
- `PUT /make-server-7e25cd44/profile/:userId` - Update profile (auth required)

### Services
- `GET /make-server-7e25cd44/services` - List services with filters
- `POST /make-server-7e25cd44/services` - Create service (vendors only)

### Bookings  
- `GET /make-server-7e25cd44/bookings` - Get user's bookings
- `POST /make-server-7e25cd44/bookings` - Create booking
- `PUT /make-server-7e25cd44/bookings/:id` - Update booking status

### Chat
- `GET /make-server-7e25cd44/chat/conversations` - List conversations
- `GET /make-server-7e25cd44/chat/:id/messages` - Get conversation messages
- `POST /make-server-7e25cd44/chat/:id/messages` - Send message

### Reviews
- `GET /make-server-7e25cd44/reviews/vendor/:id` - Get vendor reviews
- `POST /make-server-7e25cd44/reviews` - Create review (booking required)

### Notifications
- `GET /make-server-7e25cd44/notifications` - Get user notifications
- `PUT /make-server-7e25cd44/notifications/:id/read` - Mark as read

### Analytics (Vendors)
- `GET /make-server-7e25cd44/analytics/vendor/:id` - Get vendor analytics

## Security Features

### 1. Authentication Middleware
- JWT token validation on protected routes
- User context injection for authorization
- Role-based access control

### 2. Data Access Control
- Users can only access their own data (except admins)
- Vendors can only manage their own services
- Booking participants can access booking details

### 3. Input Validation
- Server-side validation for all endpoints
- SQL injection prevention via KV store abstraction
- XSS protection through proper data sanitization

## Real-time Features

### 1. Chat System
- Real-time messaging between users
- File sharing support
- Read receipts and typing indicators
- Conversation threading

### 2. Notifications
- Instant notifications for:
  - New booking requests
  - Booking status changes  
  - New messages
  - Review submissions
- Push notification support

### 3. Live Updates
- Real-time booking status updates
- Live chat message delivery
- Notification badges

## Data Models

### UserProfile
```typescript
interface UserProfile {
  id: string
  email: string
  role: 'vendor' | 'client' | 'admin'
  firstName: string
  lastName: string
  phone?: string
  bio?: string
  location?: string
  avatar?: string
  verified: boolean
  onboardingComplete: boolean
  // ... vendor-specific fields
  // ... settings and preferences
}
```

### VendorService
```typescript
interface VendorService {
  id: string
  vendorId: string
  title: string
  category: string
  description: string
  price: number
  priceType: string
  features: string[]
  portfolio: string[]
  active: boolean
  featured: boolean
}
```

### Booking
```typescript
interface Booking {
  id: string
  clientId: string
  vendorId: string
  serviceId: string
  eventDate: string
  eventTime: string
  location: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  budget: number
}
```

## Setup Instructions

### 1. Supabase Project Setup
1. Create a new Supabase project
2. Copy your project URL and API keys
3. Configure OAuth providers (Google, GitHub) if needed

### 2. Authentication Setup
- Email/password authentication is enabled by default
- For social login, configure OAuth apps:
  - Google: https://supabase.com/docs/guides/auth/social-login/auth-google  
  - GitHub: https://supabase.com/docs/guides/auth/social-login/auth-github

### 3. Database Setup
- The KV store table is automatically created by Supabase
- No additional SQL migrations needed
- All data is stored in the `kv_store_7e25cd44` table

### 4. Edge Functions Deployment
- Functions are automatically deployed in the Figma Make environment
- The server runs on Supabase Edge Functions with Deno runtime

## Usage Examples

### 1. Authentication
```typescript
const { signUp, signIn, user, profile } = useAuth()

// Sign up new user
await signUp(email, password, {
  firstName: 'John',
  lastName: 'Doe',
  role: 'client'
})

// Sign in existing user  
await signIn(email, password)
```

### 2. Creating a Service (Vendor)
```typescript
const response = await fetch('/make-server-7e25cd44/services', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'Wedding Photography',
    category: 'Photography',
    price: 2500,
    description: 'Professional wedding photography...'
  })
})
```

### 3. Booking a Service (Client)
```typescript
const booking = await fetch('/make-server-7e25cd44/bookings', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    vendorId: 'vendor-uuid',
    serviceId: 'service-uuid', 
    eventDate: '2024-06-15',
    eventTime: '14:00',
    location: 'San Francisco, CA',
    budget: 2500
  })
})
```

## Error Handling

### 1. Client-Side
- Loading states for all async operations
- Error boundaries for component failures  
- Graceful fallbacks for network issues
- User-friendly error messages

### 2. Server-Side
- Comprehensive error logging
- Standardized error responses
- Request validation and sanitization
- Rate limiting and security measures

## Performance Optimization

### 1. Caching Strategy
- Client-side state management with React Context
- Browser session storage for auth tokens
- Efficient data fetching with request deduplication

### 2. Database Optimization  
- Multi-key storage for efficient queries
- Prefix-based data organization
- Minimal data transfer with field selection

### 3. Real-time Efficiency
- Connection pooling for websockets
- Message batching for high volume
- Selective subscription management

## Monitoring & Analytics

### 1. Error Tracking
- Console logging for development
- Error aggregation for production monitoring
- Performance metrics collection

### 2. Usage Analytics  
- User engagement tracking
- Feature adoption metrics
- Performance monitoring

### 3. Business Intelligence
- Vendor performance analytics
- Client behavior insights
- Platform usage statistics

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Check environment variables are set correctly
   - Verify Supabase project is active
   - Confirm OAuth app configuration

2. **Database Connection Issues**
   - Verify KV store is accessible
   - Check service role key permissions
   - Confirm network connectivity

3. **Real-time Features Not Working**
   - Check websocket connection status
   - Verify subscription configuration
   - Confirm user permissions

### Debug Mode
Set `NODE_ENV=development` to enable:
- Debug info overlay in top-right corner
- Detailed console logging
- Quick sign-out button
- Auth state visibility

## Security Considerations

1. **API Keys**: Never expose service role key in frontend
2. **Data Validation**: All inputs validated server-side
3. **Access Control**: Role-based permissions enforced
4. **Rate Limiting**: Protect against abuse and spam
5. **Audit Logging**: Track sensitive operations

## Next Steps

1. **File Storage**: Implement Supabase Storage for portfolios
2. **Push Notifications**: Add mobile push notification support
3. **Advanced Search**: Elasticsearch integration for better search
4. **Analytics Dashboard**: Enhanced vendor analytics
5. **Payment Integration**: Stripe payment processing
6. **Mobile Apps**: React Native implementation

## Support

For issues with the Supabase integration:
1. Check the console for error messages
2. Verify environment variables are set
3. Review the API endpoint responses
4. Check authentication state in debug mode

The system is designed to be resilient and will gracefully handle most common failure scenarios with appropriate user feedback.