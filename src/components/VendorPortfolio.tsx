import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

interface VendorPortfolioProps {
  navigate: (page: string) => void;
}

interface PortfolioItem {
  id: number;
  title: string;
  category: string;
  description: string;
  images: string[];
  date: string;
  client?: string;
  featured: boolean;
}

export default function VendorPortfolio({ navigate }: VendorPortfolioProps) {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [newItem, setNewItem] = useState({
    title: '',
    category: 'wedding',
    description: '',
    images: ['']
  });

  const portfolioItems: PortfolioItem[] = [
    {
      id: 1,
      title: 'Romantic Garden Wedding',
      category: 'wedding',
      description: 'Beautiful outdoor ceremony captured in golden hour lighting with stunning floral arrangements.',
      images: [
        'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=300&fit=crop&auto=format',
        'https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?w=400&h=300&fit=crop&auto=format'
      ],
      date: '2024-06-15',
      client: 'Sarah & Michael',
      featured: true
    },
    {
      id: 2,
      title: 'Intimate Engagement Session',
      category: 'engagement',
      description: 'Cozy engagement photos in a rustic setting with natural lighting and candid moments.',
      images: [
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=300&fit=crop&auto=format'
      ],
      date: '2024-05-20',
      client: 'Emma & James',
      featured: false
    },
    {
      id: 3,
      title: 'Corporate Event Coverage',
      category: 'corporate',
      description: 'Professional event photography for tech company annual gathering.',
      images: [
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=300&fit=crop&auto=format'
      ],
      date: '2024-04-10',
      client: 'TechCorp Inc.',
      featured: false
    },
    {
      id: 4,
      title: 'Birthday Celebration',
      category: 'birthday',
      description: 'Colorful and fun birthday party with creative decorations and joyful moments.',
      images: [
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&h=300&fit=crop&auto=format'
      ],
      date: '2024-03-25',
      client: 'The Johnson Family',
      featured: true
    }
  ];

  const categories = ['all', 'wedding', 'engagement', 'corporate', 'birthday', 'other'];

  const filteredItems = selectedCategory === 'all' 
    ? portfolioItems 
    : portfolioItems.filter(item => item.category === selectedCategory);

  const handleAddNew = () => {
    setIsAddingNew(true);
  };

  const handleSaveNew = () => {
    // In a real app, this would save to backend
    console.log('Saving new portfolio item:', newItem);
    setIsAddingNew(false);
    setNewItem({ title: '', category: 'wedding', description: '', images: [''] });
  };

  const handleImageUpload = (index: number) => {
    // In a real app, this would handle file upload
    console.log('Upload image for index:', index);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('vendor-dashboard')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Button>
            <h1>My Portfolio</h1>
            <p className="text-muted-foreground">Showcase your best work to attract new clients</p>
          </div>
          <Button onClick={handleAddNew}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New
          </Button>
        </div>

        {/* Category Filter */}
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="whitespace-nowrap"
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* Add New Item Form */}
        {isAddingNew && (
          <Card className="p-6 mb-6">
            <h2 className="mb-4">Add New Portfolio Item</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Title</label>
                <Input
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  placeholder="Enter project title"
                />
              </div>
              
              <div>
                <label className="block text-sm mb-2">Category</label>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="wedding">Wedding</option>
                  <option value="engagement">Engagement</option>
                  <option value="corporate">Corporate</option>
                  <option value="birthday">Birthday</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm mb-2">Description</label>
                <Textarea
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Describe this project..."
                  rows={3}
                />
              </div>
              
              <div>
                <label className="block text-sm mb-2">Images</label>
                <div className="space-y-2">
                  {newItem.images.map((image, index) => (
                    <div key={index} className="flex space-x-2">
                      <Input
                        value={image}
                        onChange={(e) => {
                          const newImages = [...newItem.images];
                          newImages[index] = e.target.value;
                          setNewItem({ ...newItem, images: newImages });
                        }}
                        placeholder="Image URL or upload"
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleImageUpload(index)}
                      >
                        Upload
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setNewItem({ ...newItem, images: [...newItem.images, ''] })}
                  >
                    Add Another Image
                  </Button>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button onClick={handleSaveNew}>Save</Button>
                <Button variant="outline" onClick={() => setIsAddingNew(false)}>Cancel</Button>
              </div>
            </div>
          </Card>
        )}

        {/* Portfolio Grid */}
        <div className="space-y-6">
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h3>{item.title}</h3>
                      {item.featured && (
                        <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span className="capitalize">{item.category}</span>
                      <span>{item.date}</span>
                      {item.client && <span>Client: {item.client}</span>}
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    <Button variant="ghost" size="sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                
                {/* Image Gallery */}
                <div className="grid grid-cols-2 gap-2">
                  {item.images.map((image, index) => (
                    <div key={index} className="aspect-video rounded-lg overflow-hidden">
                      <ImageWithFallback
                        src={image}
                        alt={`${item.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                      <span>24</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>156</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">Share</Button>
                    <Button variant="outline" size="sm">
                      {item.featured ? 'Unfeature' : 'Feature'}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="mb-2">No portfolio items yet</h3>
            <p className="text-muted-foreground mb-4">Add your first portfolio item to showcase your work</p>
            <Button onClick={handleAddNew}>Add Portfolio Item</Button>
          </div>
        )}
      </div>
    </div>
  );
}