import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ReviewSystemProps {
  navigate: (page: string) => void;
  mode?: 'write' | 'view' | 'manage';
  vendorId?: string;
}

export default function ReviewSystem({ navigate, mode = 'view', vendorId }: ReviewSystemProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewData, setReviewData] = useState({
    title: '',
    content: '',
    categories: {
      quality: 0,
      communication: 0,
      value: 0,
      professionalism: 0
    },
    wouldRecommend: null as boolean | null,
    photos: [] as string[]
  });

  const reviews = [
    {
      id: 1,
      clientName: 'Sarah Johnson',
      clientAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b25c96be?w=50&h=50&fit=crop&auto=format',
      rating: 5,
      title: 'Absolutely Amazing Wedding Photography!',
      content: 'Alex exceeded all our expectations for our wedding day. The photos are absolutely stunning and captured every special moment perfectly. Professional, creative, and so easy to work with. Would recommend to anyone!',
      eventType: 'Wedding',
      eventDate: 'June 2024',
      categories: {
        quality: 5,
        communication: 5,
        value: 4,
        professionalism: 5
      },
      helpful: 24,
      verified: true,
      photos: [
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=200&h=150&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=200&h=150&fit=crop&auto=format'
      ],
      date: '2024-07-15',
      response: {
        vendor: 'Alex Photo Studio',
        content: 'Thank you so much Sarah! It was an absolute pleasure being part of your special day. Wishing you both a lifetime of happiness!',
        date: '2024-07-16'
      }
    },
    {
      id: 2,
      clientName: 'Mike Rodriguez',
      clientAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&auto=format',
      rating: 4,
      title: 'Great Experience for Corporate Event',
      content: 'Alex did a fantastic job capturing our company retreat. Very professional and delivered exactly what we needed. The team photos turned out great and the candid shots really captured the spirit of our event.',
      eventType: 'Corporate Event',
      eventDate: 'May 2024',
      categories: {
        quality: 4,
        communication: 5,
        value: 4,
        professionalism: 5
      },
      helpful: 18,
      verified: true,
      photos: [],
      date: '2024-06-02'
    },
    {
      id: 3,
      clientName: 'Emma Davis',
      clientAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&auto=format',
      rating: 5,
      title: 'Perfect Engagement Session',
      content: 'We absolutely loved our engagement photos! Alex made us feel so comfortable and natural. The locations were perfect and the editing style is exactly what we wanted. Can\'t wait to book for our wedding!',
      eventType: 'Engagement',
      eventDate: 'April 2024',
      categories: {
        quality: 5,
        communication: 4,
        value: 5,
        professionalism: 4
      },
      helpful: 12,
      verified: true,
      photos: [
        'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=200&h=150&fit=crop&auto=format'
      ],
      date: '2024-05-10'
    }
  ];

  const vendorInfo = {
    name: 'Alex Photo Studio',
    category: 'Photography',
    averageRating: 4.9,
    totalReviews: 127,
    ratingBreakdown: {
      5: 89,
      4: 28,
      3: 8,
      2: 2,
      1: 0
    },
    categoryRatings: {
      quality: 4.9,
      communication: 4.8,
      value: 4.7,
      professionalism: 4.9
    }
  };

  const categoryLabels = {
    quality: 'Quality of Work',
    communication: 'Communication',
    value: 'Value for Money',
    professionalism: 'Professionalism'
  };

  const renderStars = (rating: number, interactive = false, size = 'w-4 h-4') => {
    return [...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`${size} cursor-pointer ${
          i < (interactive ? (hoveredRating || rating) : rating) 
            ? 'text-yellow-400' 
            : 'text-gray-300'
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
        onClick={() => interactive && setRating(i + 1)}
        onMouseEnter={() => interactive && setHoveredRating(i + 1)}
        onMouseLeave={() => interactive && setHoveredRating(0)}
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  const handleCategoryRating = (category: string, rating: number) => {
    setReviewData(prev => ({
      ...prev,
      categories: {
        ...prev.categories,
        [category]: rating
      }
    }));
  };

  const handleSubmitReview = () => {
    const reviewSubmission = {
      ...reviewData,
      rating,
      vendorId,
      clientId: 'current-user',
      date: new Date().toISOString()
    };
    console.log('Submitting review:', reviewSubmission);
    navigate('vendor-profile');
  };

  if (mode === 'write') {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <div className="bg-white shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('vendor-profile')}
                className="mb-2"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Vendor
              </Button>
              <h1>Write a Review</h1>
              <p className="text-muted-foreground">Share your experience with {vendorInfo.name}</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Overall Rating */}
          <Card className="p-6">
            <h2 className="mb-4">Overall Rating</h2>
            <div className="text-center">
              <div className="flex justify-center space-x-1 mb-4">
                {renderStars(rating, true, 'w-8 h-8')}
              </div>
              <p className="text-sm text-muted-foreground">
                {rating === 0 ? 'Tap to rate' : 
                 rating === 1 ? 'Poor' :
                 rating === 2 ? 'Fair' :
                 rating === 3 ? 'Good' :
                 rating === 4 ? 'Very Good' : 'Excellent'}
              </p>
            </div>
          </Card>

          {/* Category Ratings */}
          <Card className="p-6">
            <h2 className="mb-4">Rate Different Aspects</h2>
            <div className="space-y-4">
              {Object.entries(categoryLabels).map(([key, label]) => (
                <div key={key}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">{label}</span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-5 h-5 cursor-pointer ${
                            star <= reviewData.categories[key as keyof typeof reviewData.categories]
                              ? 'text-yellow-400' 
                              : 'text-gray-300'
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          onClick={() => handleCategoryRating(key, star)}
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Written Review */}
          <Card className="p-6">
            <h2 className="mb-4">Tell us about your experience</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Review Title</label>
                <Input
                  placeholder="Summarize your experience"
                  value={reviewData.title}
                  onChange={(e) => setReviewData({ ...reviewData, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Your Review</label>
                <Textarea
                  placeholder="Share details about your experience..."
                  value={reviewData.content}
                  onChange={(e) => setReviewData({ ...reviewData, content: e.target.value })}
                  rows={5}
                />
              </div>
            </div>
          </Card>

          {/* Recommendation */}
          <Card className="p-6">
            <h2 className="mb-4">Would you recommend this vendor?</h2>
            <div className="flex space-x-4">
              <Button
                variant={reviewData.wouldRecommend === true ? 'default' : 'outline'}
                onClick={() => setReviewData({ ...reviewData, wouldRecommend: true })}
              >
                👍 Yes, I recommend
              </Button>
              <Button
                variant={reviewData.wouldRecommend === false ? 'default' : 'outline'}
                onClick={() => setReviewData({ ...reviewData, wouldRecommend: false })}
              >
                👎 No, I don't recommend
              </Button>
            </div>
          </Card>

          {/* Photo Upload */}
          <Card className="p-6">
            <h2 className="mb-4">Add Photos (Optional)</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <svg className="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-muted-foreground mb-2">Upload photos from your event</p>
              <Button variant="outline">Choose Photos</Button>
            </div>
          </Card>

          {/* Submit */}
          <div className="flex space-x-3">
            <Button 
              className="flex-1" 
              onClick={handleSubmitReview}
              disabled={rating === 0 || !reviewData.title || !reviewData.content}
            >
              Submit Review
            </Button>
            <Button variant="outline" onClick={() => navigate('vendor-profile')}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // View mode - display reviews
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('vendor-profile')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Profile
            </Button>
            <h1>Reviews</h1>
            <p className="text-muted-foreground">{vendorInfo.totalReviews} reviews for {vendorInfo.name}</p>
          </div>
          <Button onClick={() => navigate('write-review')}>
            Write Review
          </Button>
        </div>

        {/* Rating Summary */}
        <Card className="p-6">
          <div className="flex items-center space-x-6 mb-4">
            <div className="text-center">
              <div className="text-4xl mb-2">{vendorInfo.averageRating}</div>
              <div className="flex justify-center mb-1">
                {renderStars(vendorInfo.averageRating)}
              </div>
              <p className="text-sm text-muted-foreground">{vendorInfo.totalReviews} reviews</p>
            </div>
            <div className="flex-1">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="flex items-center space-x-2 mb-1">
                  <span className="text-sm w-8">{star} ★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{ 
                        width: `${(vendorInfo.ratingBreakdown[star as keyof typeof vendorInfo.ratingBreakdown] / vendorInfo.totalReviews) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm w-8 text-muted-foreground">
                    {vendorInfo.ratingBreakdown[star as keyof typeof vendorInfo.ratingBreakdown]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Category Ratings */}
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(vendorInfo.categoryRatings).map(([key, rating]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-sm">{categoryLabels[key as keyof typeof categoryLabels]}</span>
                <div className="flex items-center space-x-1">
                  <span className="text-sm">{rating}</span>
                  <div className="flex">
                    {renderStars(rating, false, 'w-3 h-3')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Reviews List */}
      <div className="p-6 space-y-4">
        {reviews.map((review) => (
          <Card key={review.id} className="p-6">
            <div className="flex items-start space-x-3 mb-4">
              <Avatar className="w-10 h-10">
                <AvatarImage src={review.clientAvatar} />
                <AvatarFallback>{review.clientName.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-sm">{review.clientName}</h3>
                    {review.verified && (
                      <Badge className="bg-green-100 text-green-800 text-xs">Verified</Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{review.date}</span>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <div className="flex">{renderStars(review.rating)}</div>
                  <span className="text-xs text-muted-foreground">
                    {review.eventType} • {review.eventDate}
                  </span>
                </div>
              </div>
            </div>

            <h4 className="mb-2">{review.title}</h4>
            <p className="text-muted-foreground mb-4">{review.content}</p>

            {/* Review Photos */}
            {review.photos.length > 0 && (
              <div className="flex space-x-2 mb-4">
                {review.photos.map((photo, index) => (
                  <div key={index} className="w-16 h-12 rounded overflow-hidden">
                    <ImageWithFallback
                      src={photo}
                      alt={`Review photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Category Ratings */}
            <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
              {Object.entries(review.categories).map(([key, rating]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {categoryLabels[key as keyof typeof categoryLabels]}:
                  </span>
                  <div className="flex">{renderStars(rating, false, 'w-3 h-3')}</div>
                </div>
              ))}
            </div>

            {/* Vendor Response */}
            {review.response && (
              <div className="bg-blue-50 p-4 rounded-lg mt-4">
                <div className="flex items-center space-x-2 mb-2">
                  <h5 className="text-sm">Response from {review.response.vendor}</h5>
                  <span className="text-xs text-muted-foreground">{review.response.date}</span>
                </div>
                <p className="text-sm text-muted-foreground">{review.response.content}</p>
              </div>
            )}

            {/* Review Actions */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <Button variant="ghost" size="sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V18m-7-8a2 2 0 01-2-2V6a2 2 0 012-2h2.343M11 7L9 5l2-2m-2 4h6m-7 0L6 9l2 2 2-2-2-2z" />
                </svg>
                Helpful ({review.helpful})
              </Button>
              <Button variant="ghost" size="sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
                Share
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}