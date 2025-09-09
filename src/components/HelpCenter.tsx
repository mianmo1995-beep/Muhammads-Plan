import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';

interface HelpCenterProps {
  navigate?: (page: string) => void;
}

export default function HelpCenter({ navigate }: HelpCenterProps) {
  const [selectedCategory, setSelectedCategory] = useState('general');

  const categories = [
    { id: 'general', name: 'General', count: 12 },
    { id: 'booking', name: 'Booking', count: 8 },
    { id: 'payments', name: 'Payments', count: 6 },
    { id: 'vendors', name: 'Vendors', count: 10 }
  ];

  const faqs = [
    {
      id: 1,
      question: 'How do I book a vendor?',
      answer: 'You can book a vendor by browsing services, viewing their profile, and clicking "Book Now" or sending them a message.',
      category: 'booking'
    },
    {
      id: 2,
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, and bank transfers through our secure Stripe integration.',
      category: 'payments'
    },
    {
      id: 3,
      question: 'How do I create a moodboard?',
      answer: 'Go to the Moodboard section and click "Create New". You can upload images, add colors, and share with vendors.',
      category: 'general'
    },
    {
      id: 4,
      question: 'Can I cancel a booking?',
      answer: 'Cancellation policies vary by vendor. Check the specific vendor\'s terms or contact them directly.',
      category: 'booking'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Button variant="ghost" size="sm" onClick={() => navigate && navigate('settings')}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Button>
          <div>
            <h1>Help Center</h1>
            <p className="text-muted-foreground">Get answers to common questions</p>
          </div>
        </div>

        <div className="relative mb-4">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input placeholder="Search help articles..." className="pl-10" />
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
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 text-center cursor-pointer hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="mb-1">Live Chat</h3>
            <p className="text-sm text-muted-foreground">Chat with support</p>
          </Card>
          <Card className="p-4 text-center cursor-pointer hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="mb-1">Email Support</h3>
            <p className="text-sm text-muted-foreground">Send us an email</p>
          </Card>
        </div>

        {/* FAQs */}
        <h3 className="mb-4">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {faqs.filter(faq => selectedCategory === 'general' || faq.category === selectedCategory).map((faq) => (
            <Card key={faq.id} className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="flex-1 pr-2">{faq.question}</h4>
                <Badge variant="secondary" className="text-xs">{faq.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{faq.answer}</p>
            </Card>
          ))}
        </div>

        {/* Contact Support */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="text-center">
            <h3 className="mb-2">Still need help?</h3>
            <p className="text-muted-foreground mb-4">Our support team is here to help you with any questions</p>
            <div className="flex space-x-3">
              <Button className="flex-1">Contact Support</Button>
              <Button variant="outline" className="flex-1">Schedule Call</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}