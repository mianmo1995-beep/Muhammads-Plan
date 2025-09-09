import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

interface ErrorStatesProps {
  type?: 'loadError' | 'networkError' | 'notFound' | 'unauthorized' | 'serverError' | 'validationError' | 'maintenance';
  title?: string;
  message?: string;
  action?: () => void;
  actionLabel?: string;
  navigate?: (page: string) => void;
  showContactSupport?: boolean;
  errorCode?: string;
  details?: string;
}

export default function ErrorStates({
  type = 'loadError',
  title,
  message,
  action,
  actionLabel,
  navigate,
  showContactSupport = false,
  errorCode,
  details
}: ErrorStatesProps) {

  const getErrorConfig = () => {
    switch (type) {
      case 'networkError':
        return {
          icon: (
            <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
            </svg>
          ),
          bgColor: 'bg-orange-100',
          defaultTitle: 'Connection Problem',
          defaultMessage: 'Unable to connect to our servers. Please check your internet connection and try again.',
          defaultAction: 'Retry Connection'
        };

      case 'notFound':
        return {
          icon: (
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-3-3V6a3 3 0 00-3-3H6a3 3 0 00-3 3v3m3 6V9a3 3 0 013-3h3a3 3 0 013 3v6.172a3 3 0 01-.879 2.121L10.5 19.5a3 3 0 01-4.242 0L5.379 18.621A3 3 0 014.5 16.5V12a3 3 0 013-3z" />
            </svg>
          ),
          bgColor: 'bg-blue-100',
          defaultTitle: 'Page Not Found',
          defaultMessage: 'The page you\'re looking for doesn\'t exist or has been moved.',
          defaultAction: 'Go Home'
        };

      case 'unauthorized':
        return {
          icon: (
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          ),
          bgColor: 'bg-yellow-100',
          defaultTitle: 'Access Denied',
          defaultMessage: 'You don\'t have permission to access this resource. Please sign in or contact support.',
          defaultAction: 'Sign In'
        };

      case 'serverError':
        return {
          icon: (
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
          bgColor: 'bg-red-100',
          defaultTitle: 'Server Error',
          defaultMessage: 'Our servers are experiencing issues. We\'re working to fix this as quickly as possible.',
          defaultAction: 'Try Again'
        };

      case 'validationError':
        return {
          icon: (
            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          ),
          bgColor: 'bg-amber-100',
          defaultTitle: 'Invalid Information',
          defaultMessage: 'Please check the information you\'ve entered and try again.',
          defaultAction: 'Review & Retry'
        };

      case 'maintenance':
        return {
          icon: (
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          ),
          bgColor: 'bg-purple-100',
          defaultTitle: 'Under Maintenance',
          defaultMessage: 'We\'re currently updating our services. Please check back in a few minutes.',
          defaultAction: 'Check Status'
        };

      case 'loadError':
      default:
        return {
          icon: (
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
          bgColor: 'bg-red-100',
          defaultTitle: 'Something went wrong',
          defaultMessage: 'We encountered an error while loading this content. Please try again.',
          defaultAction: 'Try Again'
        };
    }
  };

  const config = getErrorConfig();
  
  const handleAction = () => {
    if (action) {
      action();
    } else if (navigate) {
      switch (type) {
        case 'notFound':
          navigate('get-started');
          break;
        case 'unauthorized':
          navigate('login');
          break;
        default:
          window.location.reload();
      }
    }
  };

  const handleContactSupport = () => {
    if (navigate) {
      navigate('help');
    } else {
      // Fallback to email
      window.location.href = 'mailto:support@clkdit.com?subject=Error Report&body=' + 
        encodeURIComponent(`Error Type: ${type}\nError Code: ${errorCode || 'N/A'}\nPage: ${window.location.href}\nTime: ${new Date().toISOString()}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-8 text-center">
        {/* Error Icon */}
        <div className={`w-16 h-16 ${config.bgColor} rounded-full flex items-center justify-center mx-auto mb-6`}>
          {config.icon}
        </div>

        {/* Error Code Badge */}
        {errorCode && (
          <Badge variant="outline" className="mb-4">
            Error {errorCode}
          </Badge>
        )}

        {/* Title and Message */}
        <h1 className="text-xl font-semibold mb-2">
          {title || config.defaultTitle}
        </h1>
        
        <p className="text-muted-foreground mb-6">
          {message || config.defaultMessage}
        </p>

        {/* Error Details (Development Only) */}
        {details && process.env.NODE_ENV === 'development' && (
          <div className="bg-gray-50 border rounded-lg p-3 mb-6 text-left">
            <h3 className="font-medium text-gray-800 mb-2">Error Details (Dev)</h3>
            <pre className="text-xs text-gray-600 overflow-x-auto">
              {details}
            </pre>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button 
            className="w-full clkdit-button-gradient"
            onClick={handleAction}
          >
            {actionLabel || config.defaultAction}
          </Button>

          {/* Secondary Actions */}
          {navigate && (
            <div className="flex space-x-3">
              {type !== 'notFound' && (
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => navigate('get-started')}
                >
                  Go Home
                </Button>
              )}
              
              {type === 'unauthorized' ? (
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => navigate('signup')}
                >
                  Sign Up
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => window.location.reload()}
                >
                  Refresh
                </Button>
              )}
            </div>
          )}

          {/* Contact Support */}
          {showContactSupport && (
            <Button 
              variant="ghost" 
              size="sm"
              className="w-full text-muted-foreground"
              onClick={handleContactSupport}
            >
              Contact Support
            </Button>
          )}
        </div>

        {/* Status Messages */}
        {type === 'networkError' && (
          <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-700">
              💡 Tip: Check if you're connected to the internet or try switching networks
            </p>
          </div>
        )}

        {type === 'maintenance' && (
          <div className="mt-6 p-3 bg-purple-50 border border-purple-200 rounded-lg">
            <p className="text-xs text-purple-700">
              🔧 Expected downtime: 15-30 minutes
            </p>
          </div>
        )}

        {/* Timestamp for debugging */}
        <p className="text-xs text-gray-400 mt-6">
          {new Date().toLocaleTimeString()}
        </p>
      </Card>
    </div>
  );
}

// Specialized error components
export const NetworkError = (props: Partial<ErrorStatesProps>) => (
  <ErrorStates type="networkError" {...props} />
);

export const NotFoundError = (props: Partial<ErrorStatesProps>) => (
  <ErrorStates type="notFound" {...props} />
);

export const UnauthorizedError = (props: Partial<ErrorStatesProps>) => (
  <ErrorStates type="unauthorized" {...props} />
);

export const ServerError = (props: Partial<ErrorStatesProps>) => (
  <ErrorStates type="serverError" showContactSupport={true} {...props} />
);

export const ValidationError = ({ errors, ...props }: { errors?: string[] } & Partial<ErrorStatesProps>) => (
  <ErrorStates 
    type="validationError" 
    message={errors ? errors.join(', ') : undefined}
    {...props} 
  />
);