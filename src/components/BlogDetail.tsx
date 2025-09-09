import React from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface BlogDetailProps {
  navigate?: (page: string) => void;
}

export default function BlogDetail({ navigate }: BlogDetailProps) {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm p-4">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => navigate && navigate('blog')}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Button>
          <h1 className="flex-1">Article</h1>
          <Button variant="ghost" size="sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
            </svg>
          </Button>
        </div>
      </div>

      <div className="aspect-video">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&h=400&fit=crop&auto=format"
          alt="Wedding Planning"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-6">
        <Badge className="mb-4">Planning Tips</Badge>
        <h1 className="mb-4">10 Essential Wedding Planning Tips from Professional Planners</h1>
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b25c96be?w=100&h=100&fit=crop&auto=format" />
              <AvatarFallback>SM</AvatarFallback>
            </Avatar>
            <div>
              <p className="">Sarah Mitchell</p>
              <p className="text-sm text-muted-foreground">Professional Wedding Planner</p>
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <p>2 days ago</p>
            <p>5 min read</p>
          </div>
        </div>

        <div className="prose prose-sm max-w-none space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            Planning a wedding can be one of the most exciting yet overwhelming experiences of your life. With so many details to consider and decisions to make, it's easy to feel lost in the process.
          </p>
          
          <p>
            As a professional wedding planner with over 10 years of experience, I've helped hundreds of couples navigate this journey. Here are my top 10 essential tips that will help make your wedding planning process smoother and more enjoyable.
          </p>

          <h3>1. Set Your Budget First</h3>
          <p>
            Before you fall in love with any vendors or venues, establish a realistic budget. This will guide every decision you make and help you prioritize what's most important to you as a couple.
          </p>

          <h3>2. Create a Timeline</h3>
          <p>
            Start planning at least 12-18 months in advance for a large wedding. This gives you time to book popular vendors and venues, and reduces stress as your date approaches.
          </p>

          <h3>3. Book Key Vendors Early</h3>
          <p>
            Venue, photographer, and caterer should be your first bookings. These are often the most in-demand and can fill up quickly, especially during peak wedding season.
          </p>
        </div>

        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              127 Likes
            </Button>
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              23 Comments
            </Button>
          </div>
          <Button variant="outline" size="sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
}