import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Input } from './ui/input';

interface BudgetTrackerProps {
  navigate: (page: string) => void;
}

interface BudgetCategory {
  id: number;
  name: string;
  allocated: number;
  spent: number;
  color: string;
  items: BudgetItem[];
}

interface BudgetItem {
  id: number;
  vendor: string;
  description: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  dueDate: string;
}

export default function BudgetTracker({ navigate }: BudgetTrackerProps) {
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState<number | null>(null);
  const [totalBudget, setTotalBudget] = useState(25000);

  const [categories, setCategories] = useState<BudgetCategory[]>([
    {
      id: 1,
      name: 'Photography',
      allocated: 3500,
      spent: 1750,
      color: 'blue',
      items: [
        {
          id: 1,
          vendor: 'Alex Photo Studio',
          description: 'Wedding Photography Package',
          amount: 1750,
          status: 'paid',
          dueDate: '2024-06-15'
        },
        {
          id: 2,
          vendor: 'Alex Photo Studio',
          description: 'Final Payment',
          amount: 1750,
          status: 'pending',
          dueDate: '2024-08-15'
        }
      ]
    },
    {
      id: 2,
      name: 'Venue',
      allocated: 5000,
      spent: 2500,
      color: 'green',
      items: [
        {
          id: 3,
          vendor: 'Sunset Gardens',
          description: 'Venue Deposit',
          amount: 2500,
          status: 'paid',
          dueDate: '2024-06-01'
        },
        {
          id: 4,
          vendor: 'Sunset Gardens',
          description: 'Final Payment',
          amount: 2500,
          status: 'pending',
          dueDate: '2024-08-10'
        }
      ]
    },
    {
      id: 3,
      name: 'Catering',
      allocated: 5400,
      spent: 5400,
      color: 'purple',
      items: [
        {
          id: 5,
          vendor: 'Emma\'s Catering',
          description: 'Wedding Catering',
          amount: 5400,
          status: 'paid',
          dueDate: '2024-07-15'
        }
      ]
    },
    {
      id: 4,
      name: 'Music & Entertainment',
      allocated: 1200,
      spent: 0,
      color: 'yellow',
      items: []
    },
    {
      id: 5,
      name: 'Flowers & Decorations',
      allocated: 2500,
      spent: 0,
      color: 'pink',
      items: []
    }
  ]);

  const totalAllocated = categories.reduce((sum, cat) => sum + cat.allocated, 0);
  const totalSpent = categories.reduce((sum, cat) => sum + cat.spent, 0);
  const remainingBudget = totalBudget - totalSpent;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (color: string) => {
    switch (color) {
      case 'blue': return 'border-l-blue-500';
      case 'green': return 'border-l-green-500';
      case 'purple': return 'border-l-purple-500';
      case 'yellow': return 'border-l-yellow-500';
      case 'pink': return 'border-l-pink-500';
      default: return 'border-l-gray-500';
    }
  };

  const addNewCategory = () => {
    const newCategory: BudgetCategory = {
      id: Date.now(),
      name: 'New Category',
      allocated: 0,
      spent: 0,
      color: 'gray',
      items: []
    };
    setCategories([...categories, newCategory]);
    setIsAddingCategory(false);
  };

  const updateCategory = (id: number, updates: Partial<BudgetCategory>) => {
    setCategories(categories.map(cat => 
      cat.id === id ? { ...cat, ...updates } : cat
    ));
  };

  const addNewItem = (categoryId: number) => {
    const newItem: BudgetItem = {
      id: Date.now(),
      vendor: 'New Vendor',
      description: 'New expense',
      amount: 0,
      status: 'pending',
      dueDate: '2024-08-01'
    };
    
    setCategories(categories.map(cat => 
      cat.id === categoryId 
        ? { ...cat, items: [...cat.items, newItem] }
        : cat
    ));
    setIsAddingItem(null);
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
              onClick={() => navigate('client-dashboard')}
              className="mb-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Button>
            <h1>Budget Tracker</h1>
            <p className="text-muted-foreground">Keep track of your event expenses</p>
          </div>
          <Button onClick={() => setIsAddingCategory(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Category
          </Button>
        </div>

        {/* Budget Overview */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Budget</span>
              <Button variant="ghost" size="sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Button>
            </div>
            <p className="text-2xl">${totalBudget.toLocaleString()}</p>
          </Card>
          
          <Card className="p-4">
            <p className="text-sm text-muted-foreground mb-2">Remaining</p>
            <p className={`text-2xl ${remainingBudget < 0 ? 'text-red-600' : 'text-green-600'}`}>
              ${remainingBudget.toLocaleString()}
            </p>
          </Card>
        </div>

        {/* Spending Progress */}
        <Card className="p-4">
          <div className="flex justify-between text-sm mb-2">
            <span>Budget Progress</span>
            <span>${totalSpent.toLocaleString()} / ${totalBudget.toLocaleString()}</span>
          </div>
          <Progress 
            value={(totalSpent / totalBudget) * 100} 
            className="h-3 mb-2" 
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{((totalSpent / totalBudget) * 100).toFixed(1)}% used</span>
            <span>{remainingBudget < 0 ? 'Over budget' : 'Within budget'}</span>
          </div>
        </Card>
      </div>

      <div className="p-6 space-y-4">
        {/* Budget Categories */}
        {categories.map((category) => (
          <Card key={category.id} className={`border-l-4 ${getCategoryColor(category.color)}`}>
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1">
                  <h3 className="mb-1">{category.name}</h3>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <span>Allocated: ${category.allocated.toLocaleString()}</span>
                    <span>Spent: ${category.spent.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsAddingItem(category.id)}
                  >
                    Add Item
                  </Button>
                  <Button variant="ghost" size="sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </Button>
                </div>
              </div>

              {/* Category Progress */}
              <div className="mb-4">
                <Progress 
                  value={category.allocated > 0 ? (category.spent / category.allocated) * 100 : 0} 
                  className="h-2" 
                />
              </div>

              {/* Category Items */}
              {category.items.length > 0 && (
                <div className="space-y-2">
                  {category.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-sm">{item.vendor}</h4>
                          <Badge className={getStatusColor(item.status)}>
                            {item.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                        <p className="text-xs text-muted-foreground">Due: {item.dueDate}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm">${item.amount.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Item Form */}
              {isAddingItem === category.id && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <h4 className="text-sm mb-3">Add New Expense</h4>
                  <div className="space-y-2">
                    <Input placeholder="Vendor name" />
                    <Input placeholder="Description" />
                    <Input placeholder="Amount" type="number" />
                    <Input placeholder="Due date" type="date" />
                    <div className="flex space-x-2">
                      <Button size="sm" onClick={() => addNewItem(category.id)}>
                        Add
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setIsAddingItem(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {category.items.length === 0 && isAddingItem !== category.id && (
                <div className="text-center py-4 text-sm text-muted-foreground">
                  No expenses added yet
                </div>
              )}
            </div>
          </Card>
        ))}

        {/* Summary Card */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <h3 className="mb-4">Budget Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 bg-white rounded-lg">
              <p className="text-lg text-green-600">${(totalBudget - totalSpent).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Remaining</p>
            </div>
            <div className="p-3 bg-white rounded-lg">
              <p className="text-lg text-blue-600">{categories.length}</p>
              <p className="text-xs text-muted-foreground">Categories</p>
            </div>
          </div>
          
          {remainingBudget < 0 && (
            <div className="mt-4 p-3 bg-red-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <p className="text-sm text-red-600">
                  You're ${Math.abs(remainingBudget).toLocaleString()} over budget
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}