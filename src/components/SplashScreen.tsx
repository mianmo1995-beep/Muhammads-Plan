import React, { useState, useEffect } from 'react';
import { Progress } from './ui/progress';
import Logo, { LogoBrand } from './ui/Logo';

interface SplashScreenProps {
  onSkipToDemo?: (role: 'vendor' | 'client' | 'admin') => void;
}

export default function SplashScreen({ onSkipToDemo }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [currentFeature, setCurrentFeature] = useState(0);

  const features = [
    'Connecting with top vendors...',
    'Preparing your workspace...',
    'Loading event planning tools...',
    'Almost ready...'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 100;
        const newProgress = prev + 2;
        
        // Update feature text based on progress
        if (newProgress > 25 && currentFeature === 0) setCurrentFeature(1);
        if (newProgress > 50 && currentFeature === 1) setCurrentFeature(2);
        if (newProgress > 75 && currentFeature === 2) setCurrentFeature(3);
        
        return newProgress;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [currentFeature]);

  return (
    <div className="min-h-screen clkdit-gradient flex flex-col items-center justify-center text-white p-6">
      {/* Logo */}
      <div className="mb-12 text-center">
        <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mb-6 backdrop-blur-sm animate-pulse">
          <LogoBrand size="lg" className="filter brightness-0 invert" />
        </div>
        <h1 className="text-4xl mb-2 text-white font-bold">CLKDIT</h1>
        <p className="text-white/90 text-lg">Your Event Planning Marketplace</p>
      </div>

      {/* Feature Preview Cards */}
      <div className="grid grid-cols-2 gap-4 mb-12 w-full max-w-sm">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center transition-transform hover:scale-105">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <p className="text-xs text-white/80 font-medium">Find Vendors</p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center transition-transform hover:scale-105">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <p className="text-xs text-white/80 font-medium">Chat & Book</p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center transition-transform hover:scale-105">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-xs text-white/80 font-medium">Moodboards</p>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center transition-transform hover:scale-105">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-xs text-white/80 font-medium">Payments</p>
        </div>
      </div>

      {/* Loading Section */}
      <div className="w-full max-w-sm">
        <div className="mb-4">
          <p className="text-center text-white/90 mb-2 font-medium">
            {features[currentFeature]}
          </p>
        </div>
        
        <Progress 
          value={progress} 
          className="h-3 bg-white/20 rounded-full overflow-hidden"
        />
        
        <div className="flex justify-between text-xs text-white/60 mt-2">
          <span className="font-medium">CLKDIT v1.0</span>
          <span className="font-medium">{progress}%</span>
        </div>
      </div>

      {/* Animated dots */}
      <div className="flex space-x-1 mt-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 bg-white/60 rounded-full animate-pulse"
            style={{
              animationDelay: `${i * 0.2}s`,
              animationDuration: '1.5s'
            }}
          />
        ))}
      </div>

      {/* Demo Mode - Only show if onSkipToDemo is provided */}
      {onSkipToDemo && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 flex flex-wrap justify-center gap-2 max-w-xs">
          <button
            onClick={() => onSkipToDemo('client')}
            className="bg-white/20 backdrop-blur-sm text-white text-xs px-4 py-2 rounded-full hover:bg-white/30 transition-all duration-300 hover:scale-105 font-medium"
          >
            Demo as Client
          </button>
          <button
            onClick={() => onSkipToDemo('vendor')}
            className="bg-white/20 backdrop-blur-sm text-white text-xs px-4 py-2 rounded-full hover:bg-white/30 transition-all duration-300 hover:scale-105 font-medium"
          >
            Demo as Vendor
          </button>
          <button
            onClick={() => onSkipToDemo('admin')}
            className="bg-white/20 backdrop-blur-sm text-white text-xs px-4 py-2 rounded-full hover:bg-white/30 transition-all duration-300 hover:scale-105 font-medium"
          >
            Demo as Admin
          </button>
        </div>
      )}

      {/* Branding footer */}
      <div className="absolute bottom-4 text-center">
        <p className="text-white/50 text-xs">
          © 2024 CLKDIT. All rights reserved.
        </p>
      </div>
    </div>
  );
}