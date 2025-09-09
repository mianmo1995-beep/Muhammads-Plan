import React, { useState, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface MoodboardProps {
  navigate: (page: string) => void;
}

interface MoodboardItem {
  id: string;
  type: 'image' | 'color' | 'text' | 'inspiration';
  content: string;
  title?: string;
  description?: string;
  tags?: string[];
  position?: { x: number; y: number };
  size?: { width: number; height: number };
}

interface MoodboardTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  items: MoodboardItem[];
  category: string;
}

export default function Moodboard({ navigate }: MoodboardProps) {
  const [currentMoodboard, setCurrentMoodboard] = useState<MoodboardItem[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [moodboardTitle, setMoodboardTitle] = useState('My Event Moodboard');
  const [isEditing, setIsEditing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(true);
  const [draggedItem, setDraggedItem] = useState<MoodboardItem | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [selectedColor, setSelectedColor] = useState('#C770D9');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const templates: MoodboardTemplate[] = [
    {
      id: 'wedding-romantic',
      name: 'Romantic Wedding',
      description: 'Soft colors and elegant details',
      thumbnail: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=200&h=150&fit=crop&auto=format',
      category: 'Wedding',
      items: [
        {
          id: 'item-1',
          type: 'image',
          content: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=300&h=200&fit=crop&auto=format',
          title: 'Romantic Ceremony',
          tags: ['romantic', 'ceremony'],
          position: { x: 0, y: 0 },
          size: { width: 200, height: 150 }
        },
        {
          id: 'item-2',
          type: 'color',
          content: '#F8BBD9',
          title: 'Blush Pink',
          position: { x: 220, y: 0 },
          size: { width: 100, height: 100 }
        },
        {
          id: 'item-3',
          type: 'color',
          content: '#FFFFFF',
          title: 'Pure White',
          position: { x: 340, y: 0 },
          size: { width: 100, height: 100 }
        },
        {
          id: 'item-4',
          type: 'text',
          content: 'Elegant & Timeless',
          title: 'Theme',
          position: { x: 0, y: 170 },
          size: { width: 200, height: 80 }
        }
      ]
    },
    {
      id: 'wedding-rustic',
      name: 'Rustic Wedding',
      description: 'Natural elements and earthy tones',
      thumbnail: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=200&h=150&fit=crop&auto=format',
      category: 'Wedding',
      items: [
        {
          id: 'item-1',
          type: 'image',
          content: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=300&h=200&fit=crop&auto=format',
          title: 'Garden Venue',
          tags: ['rustic', 'outdoor'],
          position: { x: 0, y: 0 },
          size: { width: 200, height: 150 }
        },
        {
          id: 'item-2',
          type: 'color',
          content: '#8B7355',
          title: 'Earth Brown',
          position: { x: 220, y: 0 },
          size: { width: 100, height: 100 }
        },
        {
          id: 'item-3',
          type: 'color',
          content: '#A8B59C',
          title: 'Sage Green',
          position: { x: 340, y: 0 },
          size: { width: 100, height: 100 }
        }
      ]
    },
    {
      id: 'birthday-modern',
      name: 'Modern Birthday',
      description: 'Bold colors and contemporary style',
      thumbnail: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=200&h=150&fit=crop&auto=format',
      category: 'Birthday',
      items: [
        {
          id: 'item-1',
          type: 'image',
          content: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=300&h=200&fit=crop&auto=format',
          title: 'Party Setup',
          tags: ['modern', 'birthday'],
          position: { x: 0, y: 0 },
          size: { width: 200, height: 150 }
        },
        {
          id: 'item-2',
          type: 'color',
          content: '#FF6B6B',
          title: 'Coral Red',
          position: { x: 220, y: 0 },
          size: { width: 100, height: 100 }
        },
        {
          id: 'item-3',
          type: 'color',
          content: '#4ECDC4',
          title: 'Turquoise',
          position: { x: 340, y: 0 },
          size: { width: 100, height: 100 }
        }
      ]
    }
  ];

  const colors = [
    '#C770D9', '#E4B5F0', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#F8BBD9', '#B19CD9', '#FFB6C1', '#87CEEB',
    '#F0E68C', '#DEB887', '#D2691E', '#CD853F', '#A0522D', '#8B4513'
  ];

  const addItem = (item: Omit<MoodboardItem, 'id'>) => {
    const newItem: MoodboardItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      position: { x: Math.random() * 300, y: Math.random() * 200 },
      size: item.size || { width: 150, height: 120 }
    };
    
    setCurrentMoodboard(prev => [...prev, newItem]);
  };

  const removeItem = (itemId: string) => {
    setCurrentMoodboard(prev => prev.filter(item => item.id !== itemId));
  };

  const updateItemPosition = (itemId: string, position: { x: number; y: number }) => {
    setCurrentMoodboard(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, position } : item
      )
    );
  };

  const loadTemplate = (template: MoodboardTemplate) => {
    setCurrentMoodboard(template.items);
    setSelectedTemplate(template.id);
    setMoodboardTitle(template.name);
    setShowTemplates(false);
    setIsEditing(true);
  };

  const addTextItem = () => {
    if (!newItemText.trim()) return;
    
    addItem({
      type: 'text',
      content: newItemText,
      title: 'Custom Text'
    });
    
    setNewItemText('');
  };

  const addColorItem = () => {
    addItem({
      type: 'color',
      content: selectedColor,
      title: `Color ${selectedColor}`
    });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          addItem({
            type: 'image',
            content: e.target.result as string,
            title: file.name
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragStart = (item: MoodboardItem) => {
    setDraggedItem(item);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    if (!draggedItem) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    updateItemPosition(draggedItem.id, { x: Math.max(0, x - 75), y: Math.max(0, y - 60) });
    setDraggedItem(null);
  };

  const exportMoodboard = () => {
    const moodboardData = {
      title: moodboardTitle,
      items: currentMoodboard,
      createdAt: new Date().toISOString()
    };
    
    // Create downloadable JSON file
    const dataStr = JSON.stringify(moodboardData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${moodboardTitle.replace(/\s+/g, '_').toLowerCase()}_moodboard.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (showTemplates) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <div className="bg-white shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1>Create Moodboard</h1>
              <p className="text-muted-foreground">
                Visualize your event style and inspiration
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate('client-dashboard')}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Close
            </Button>
          </div>
        </div>

        <div className="p-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <Card 
              className="p-6 cursor-pointer hover:shadow-lg transition-all clkdit-border-gradient"
              onClick={() => {
                setShowTemplates(false);
                setIsEditing(true);
              }}
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-clkdit-purple/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-clkdit-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <h3 className="font-medium mb-1">Start from Scratch</h3>
                <p className="text-sm text-muted-foreground">Create a custom moodboard</p>
              </div>
            </Card>

            <Card className="p-6 cursor-pointer hover:shadow-lg transition-all">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                </div>
                <h3 className="font-medium mb-1">Import Images</h3>
                <p className="text-sm text-muted-foreground">Upload your inspiration</p>
              </div>
            </Card>

            <Card className="p-6 cursor-pointer hover:shadow-lg transition-all">
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                </div>
                <h3 className="font-medium mb-1">AI Suggestions</h3>
                <p className="text-sm text-muted-foreground">Get AI-powered ideas</p>
              </div>
            </Card>
          </div>

          {/* Templates */}
          <div>
            <h2 className="mb-4">Choose a Template</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-all">
                  <div className="aspect-video bg-gray-200 relative">
                    <ImageWithFallback
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button 
                        className="clkdit-button-gradient"
                        onClick={() => loadTemplate(template)}
                      >
                        Use Template
                      </Button>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{template.name}</h3>
                      <Badge variant="outline">{template.category}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Input
              value={moodboardTitle}
              onChange={(e) => setMoodboardTitle(e.target.value)}
              className="text-xl font-bold border-none p-0 bg-transparent"
            />
            <p className="text-muted-foreground">
              {currentMoodboard.length} items in your moodboard
            </p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => setShowTemplates(true)}>
              Templates
            </Button>
            <Button onClick={exportMoodboard} disabled={currentMoodboard.length === 0}>
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Tools */}
        <Card className="p-4 mb-6">
          <h3 className="font-medium mb-4">Add Items</h3>
          <div className="space-y-4">
            {/* Add Image */}
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex-shrink-0"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Add Image
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <span className="text-sm text-muted-foreground">Upload your inspiration images</span>
            </div>

            {/* Add Text */}
            <div className="flex items-center space-x-3">
              <div className="flex space-x-2 flex-1">
                <Input
                  placeholder="Add text note..."
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTextItem()}
                />
                <Button onClick={addTextItem} disabled={!newItemText.trim()}>
                  Add Text
                </Button>
              </div>
            </div>

            {/* Add Color */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-10 h-10 rounded border"
                />
                <Button onClick={addColorItem}>Add Color</Button>
              </div>
              <div className="flex space-x-1">
                {colors.slice(0, 8).map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className="w-6 h-6 rounded border hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Moodboard Canvas */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Your Moodboard</h3>
            {currentMoodboard.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMoodboard([])}
              >
                Clear All
              </Button>
            )}
          </div>

          <div
            className="relative bg-white border-2 border-dashed border-gray-300 rounded-lg min-h-96 overflow-hidden"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {currentMoodboard.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  <p>Drag items here or use the tools above to start your moodboard</p>
                </div>
              </div>
            ) : (
              currentMoodboard.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => handleDragStart(item)}
                  className="absolute cursor-move group"
                  style={{
                    left: item.position?.x || 0,
                    top: item.position?.y || 0,
                    width: item.size?.width || 150,
                    height: item.size?.height || 120
                  }}
                >
                  <div className="relative w-full h-full bg-white rounded border shadow-sm hover:shadow-md transition-shadow">
                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>

                    {/* Item Content */}
                    {item.type === 'image' && (
                      <img
                        src={item.content}
                        alt={item.title}
                        className="w-full h-full object-cover rounded"
                      />
                    )}

                    {item.type === 'color' && (
                      <div className="w-full h-full rounded flex items-center justify-center">
                        <div
                          className="w-full h-full rounded"
                          style={{ backgroundColor: item.content }}
                        />
                      </div>
                    )}

                    {item.type === 'text' && (
                      <div className="w-full h-full p-3 flex items-center justify-center text-center">
                        <div>
                          <p className="text-sm font-medium">{item.content}</p>
                          {item.title && (
                            <p className="text-xs text-muted-foreground mt-1">{item.title}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Item Title */}
                    {item.title && item.type !== 'text' && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-2">
                        <p className="text-xs truncate">{item.title}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Share & Export */}
        {currentMoodboard.length > 0 && (
          <Card className="p-4 mt-6">
            <h3 className="font-medium mb-4">Share Your Moodboard</h3>
            <div className="flex space-x-3">
              <Button className="flex-1" onClick={exportMoodboard}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download
              </Button>
              <Button variant="outline" className="flex-1">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                </svg>
                Share Link
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}