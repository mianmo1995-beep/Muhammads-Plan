import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface BlogFeedProps {
  navigate?: (page: string) => void;
}

export default function BlogFeed({ navigate }: BlogFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Posts', count: 124 },
    { id: 'wedding', name: 'Weddings', count: 45 },
    { id: 'planning', name: 'Planning Tips', count: 32 },
    { id: 'trends', name: 'Trends', count: 28 },
    { id: 'vendors', name: 'Vendor Spotlight', count: 19 }
  ];

  const posts = [
    {
      id: 1,
      title: '10 Essential Wedding Planning Tips from Professional Planners',
      excerpt: 'Planning a wedding can be overwhelming, but with these expert tips from seasoned wedding planners, you\'ll be able to navigate the process with confidence.',
      author: 'Sarah Mitchell',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25c96be?w=100&h=100&fit=crop&auto=format',
      date: '2 days ago',
      readTime: '5 min read',
      category: 'Planning Tips',
      image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=250&fit=crop&auto=format',
      likes: 127,
      comments: 23,
      featured: true
    },
    {
      id: 2,
      title: 'Spring Wedding Color Trends 2024',
      excerpt: 'Discover the hottest color palettes for spring weddings this year, from soft pastels to bold statement hues.',
      author: 'Emma Davis',
      authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&auto=format',
      date: '5 days ago',
      readTime: '3 min read',
      category: 'Trends',
      image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400&h=250&fit=crop&auto=format',
      likes: 89,
      comments: 15,
      featured: false
    },
    {
      id: 3,
      title: 'Budget-Friendly Birthday Party Ideas That Look Expensive',
      excerpt: 'Create stunning birthday celebrations without breaking the bank with these creative and affordable ideas.',
      author: 'Mike Rodriguez',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&auto=format',
      date: '1 week ago',
      readTime: '4 min read',
      category: 'Planning Tips',
      image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&h=250&fit=crop&auto=format',
      likes: 156,
      comments: 32,
      featured: false
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1>Blog</h1>
            <p className="text-muted-foreground">Expert tips and inspiration for your events</p>
          </div>
          <Button size="sm">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Write Post
          </Button>
        </div>

        <div className="relative mb-4">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input placeholder="Search articles..." className="pl-10" />
        </div>

        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="whitespace-nowrap"
            >
              {category.name} ({category.count})
            </Button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {posts.map((post) => (
          <Card key={post.id} className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate && navigate('blog-detail')}>
            {post.featured && (
              <Badge className="absolute top-4 left-4 z-10 bg-yellow-100 text-yellow-800">Featured</Badge>
            )}
            <div className="aspect-video relative">
              <ImageWithFallback
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <Badge variant="secondary" className="mb-2">{post.category}</Badge>
              <h3 className="mb-2">{post.title}</h3>
              <p className="text-muted-foreground mb-3">{post.excerpt}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Avatar className="w-6 h-6">
                    <AvatarImage src={post.authorAvatar} />
                    <AvatarFallback>{post.author.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{post.author}</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span>{post.likes}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span>{post.comments}</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}