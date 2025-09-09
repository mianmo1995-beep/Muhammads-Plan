import React from 'react';
import { Card } from './ui/card';
import Logo from './ui/Logo';

interface LoadingStatesProps {
  type?: 'app' | 'page' | 'card' | 'button' | 'inline' | 'overlay';
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingStates({ 
  type = 'page', 
  message = 'Loading...', 
  size = 'md' 
}: LoadingStatesProps) {
  
  const Spinner = ({ className = "w-8 h-8" }: { className?: string }) => (
    <div className={`${className} animate-spin`}>
      <svg className="w-full h-full" fill="none" viewBox="0 0 24 24">
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
  );

  const PulsingCard = () => (
    <Card className="p-6">
      <div className="animate-pulse">
        <div className="flex space-x-4">
          <div className="rounded-full bg-gray-200 h-10 w-10"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  switch (type) {
    case 'app':
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="mb-8">
              <Logo size="lg" />
            </div>
            <div className="mb-6">
              <Spinner className="w-12 h-12 text-clkdit-purple mx-auto" />
            </div>
            <h2 className="text-lg font-medium mb-2">Welcome to CLKDIT</h2>
            <p className="text-muted-foreground">Setting up your experience...</p>
            
            {/* Loading Progress Dots */}
            <div className="flex justify-center space-x-1 mt-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 bg-clkdit-purple rounded-full animate-pulse"
                  style={{ animationDelay: `${i * 0.3}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      );

    case 'page':
      return (
        <div className="min-h-screen bg-gray-50 pb-20">
          <div className="p-6">
            <div className="text-center py-12">
              <Spinner className={`${sizeClasses[size]} text-clkdit-purple mx-auto mb-4`} />
              <p className="text-muted-foreground">{message}</p>
            </div>
          </div>
        </div>
      );

    case 'card':
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <PulsingCard key={i} />
          ))}
        </div>
      );

    case 'button':
      return (
        <div className="flex items-center justify-center">
          <Spinner className={`${sizeClasses[size]} mr-2`} />
          <span>{message}</span>
        </div>
      );

    case 'inline':
      return (
        <div className="flex items-center space-x-2">
          <Spinner className={sizeClasses[size]} />
          <span className="text-sm text-muted-foreground">{message}</span>
        </div>
      );

    case 'overlay':
      return (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <Card className="p-8 mx-4 max-w-sm w-full text-center">
            <Spinner className={`${sizeClasses[size]} text-clkdit-purple mx-auto mb-4`} />
            <p className="text-muted-foreground">{message}</p>
          </Card>
        </div>
      );

    default:
      return (
        <div className="flex items-center justify-center p-4">
          <Spinner className={sizeClasses[size]} />
        </div>
      );
  }
}

// Additional loading components for specific use cases
export const SkeletonCard = () => (
  <Card className="p-4">
    <div className="animate-pulse">
      <div className="flex space-x-4">
        <div className="rounded bg-gray-200 h-16 w-16 flex-shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          <div className="space-y-1">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
          <div className="flex space-x-2 pt-2">
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
            <div className="h-8 bg-gray-200 rounded flex-1"></div>
          </div>
        </div>
      </div>
    </div>
  </Card>
);

export const SkeletonText = ({ lines = 3, className = "" }: { lines?: number; className?: string }) => (
  <div className={`animate-pulse space-y-2 ${className}`}>
    {[...Array(lines)].map((_, i) => (
      <div
        key={i}
        className={`h-3 bg-gray-200 rounded ${
          i === lines - 1 ? 'w-3/4' : 'w-full'
        }`}
      />
    ))}
  </div>
);

export const LoadingButton = ({ children, loading, ...props }: any) => (
  <button {...props} disabled={loading || props.disabled}>
    {loading ? (
      <div className="flex items-center justify-center">
        <Spinner className="w-4 h-4 mr-2" />
        Loading...
      </div>
    ) : (
      children
    )}
  </button>
);