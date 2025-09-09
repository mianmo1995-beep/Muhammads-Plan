import React from 'react';

interface LogoProps {
  variant?: 'full' | 'compact' | 'icon';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

export default function Logo({ 
  variant = 'full', 
  size = 'md', 
  className = '',
  showText = true 
}: LogoProps) {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
    xl: 'h-16'
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  // Create a branded icon as fallback
  const BrandIcon = ({ size: iconSize }: { size: string }) => (
    <div className={`${iconSize} ${iconSize.replace('h-', 'w-')} clkdit-gradient rounded-lg flex items-center justify-center`}>
      <span className="text-white font-bold text-lg">C</span>
    </div>
  );

  if (variant === 'icon') {
    return (
      <div className={`flex items-center ${className}`}>
        <BrandIcon size={sizeClasses[size]} />
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <BrandIcon size={sizeClasses[size]} />
        {showText && (
          <span className={`font-bold clkdit-text-gradient ${textSizeClasses[size]}`}>
            CLKDIT
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <BrandIcon size={sizeClasses[size]} />
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold text-foreground ${textSizeClasses[size]}`}>
            CLKDIT
          </span>
          <span className="text-xs text-muted-foreground">
            Event Planning Marketplace
          </span>
        </div>
      )}
    </div>
  );
}

export function LogoBrand({ 
  size = 'md', 
  className = '',
  animated = false 
}: { 
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animated?: boolean;
}) {
  const sizeClasses = {
    sm: 'h-6',
    md: 'h-8',
    lg: 'h-12',
    xl: 'h-16'
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`relative ${animated ? 'transition-transform hover:scale-105' : ''}`}>
        <div className={`${sizeClasses[size]} ${sizeClasses[size].replace('h-', 'w-')} clkdit-gradient rounded-xl flex items-center justify-center`}>
          <span className="text-white font-bold text-xl">C</span>
        </div>
        {animated && (
          <div className="absolute inset-0 bg-gradient-to-r from-clkdit-purple to-clkdit-light-purple opacity-0 hover:opacity-20 transition-opacity rounded-xl"></div>
        )}
      </div>
    </div>
  );
}