import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { useTasks } from '../utils/supabase/hooks';
import { useApp } from '../utils/app-context';

interface TaskManagerProps {
  navigate: (page: string) => void;
}

interface Task {
  id: number;
  title: string;
  description?: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'completed';
  dueDate: string;
  assignedTo?: string;
  createdAt: string;
}

export default function TaskManager({ navigate }: TaskManagerProps) {
  const { currentEventId } = useApp();
  const { tasks: apiTasks, loading, error, loadTasks, createTask, updateTask } = useTasks(currentEventId);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');

  const mockTasks: Task[] = [
    {
      id: 1,
      title: 'Finalize menu with caterer',
      description: 'Review final menu options and confirm dietary restrictions',
      category: 'Catering',
      priority: 'high',
      status: 'todo',
      dueDate: '2024-08-01',
      assignedTo: 'Emma\'s Catering',
      createdAt: '2024-07-15'
    },
    {
      id: 2,
      title: 'Send invitations to remaining guests',
      description: 'Send digital invitations to the last 20 guests on the list',
      category: 'Planning',
      priority: 'high',
      status: 'in-progress',
      dueDate: '2024-08-05',
      createdAt: '2024-07-10'
    },
    {
      id: 3,
      title: 'Schedule rehearsal dinner',
      description: 'Book venue and coordinate with wedding party',
      category: 'Planning',
      priority: 'medium',
      status: 'todo',
      dueDate: '2024-08-10',
      createdAt: '2024-07-12'
    },
    {
      id: 4,
      title: 'Confirm transportation',
      description: 'Verify pickup times and locations for wedding day',
      category: 'Logistics',
      priority: 'medium',
      status: 'completed',
      dueDate: '2024-08-12',
      assignedTo: 'Luxury Transport Co.',
      createdAt: '2024-07-08'
    },
    {
      id: 5,
      title: 'Order wedding favors',
      description: 'Place order for personalized wedding favors for guests',
      category: 'Decorations',
      priority: 'low',
      status: 'todo',
      dueDate: '2024-08-15',
      createdAt: '2024-07-14'
    }
  ];

  // Use API tasks if available, otherwise use mock tasks
  const tasks = apiTasks.length > 0 ? apiTasks : mockTasks;

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'Planning',
    priority: 'medium' as const,
    dueDate: '',
    assignedTo: ''
  });

  const statusFilters = ['all', 'todo', 'in-progress', 'completed'];
  const priorityFilters = ['all', 'low', 'medium', 'high'];
  const categories = ['Planning', 'Catering', 'Logistics', 'Decorations', 'Photography', 'Music', 'Other'];

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = selectedStatus === 'all' || task.status === selectedStatus;
    const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
    return matchesStatus && matchesPriority;
  });

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'completed').length
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'todo': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBorderColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  const updateTaskStatus = async (id: number, status: Task['status']) => {
    try {
      await updateTask(id.toString(), { status });
      // Refresh tasks after update
      await loadTasks();
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const addNewTask = async () => {
    if (!newTask.title.trim()) return;

    try {
      const taskData = {
        title: newTask.title,
        description: newTask.description,
        category: newTask.category,
        priority: newTask.priority,
        status: 'todo' as const,
        dueDate: newTask.dueDate,
        assignedTo: newTask.assignedTo || undefined,
        eventId: currentEventId
      };

      await createTask(taskData);
      
      setNewTask({
        title: '',
        description: '',
        category: 'Planning',
        priority: 'medium',
        dueDate: '',
        assignedTo: ''
      });
      setIsAddingTask(false);
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const deleteTask = async (id: number) => {
    // For now, just update the status to a "deleted" state
    // In a real app, you'd have a delete endpoint
    await updateTaskStatus(id, 'completed');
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
            <h1>Task Manager</h1>
            <p className="text-muted-foreground">Stay organized with your event planning tasks</p>
          </div>
          <Button onClick={() => setIsAddingTask(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Task
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 012-2h2m-6 9l2 2 4-4" />
                </svg>
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl text-green-600">{stats.completed}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>
        </div>

        {/* Progress Overview */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-lg text-gray-600">{stats.todo}</p>
              <p className="text-xs text-muted-foreground">To Do</p>
            </div>
            <div>
              <p className="text-lg text-blue-600">{stats.inProgress}</p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </div>
            <div>
              <p className="text-lg text-green-600">{stats.completed}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div>
              <p className="text-lg text-red-600">{stats.overdue}</p>
              <p className="text-xs text-muted-foreground">Overdue</p>
            </div>
          </div>
        </Card>

        {/* Filters */}
        <div className="space-y-3">
          <div>
            <p className="text-sm mb-2">Status</p>
            <div className="flex space-x-2 overflow-x-auto">
              {statusFilters.map((status) => (
                <Button
                  key={status}
                  variant={selectedStatus === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedStatus(status)}
                  className="whitespace-nowrap"
                >
                  {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
                </Button>
              ))}
            </div>
          </div>
          
          <div>
            <p className="text-sm mb-2">Priority</p>
            <div className="flex space-x-2 overflow-x-auto">
              {priorityFilters.map((priority) => (
                <Button
                  key={priority}
                  variant={selectedPriority === priority ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPriority(priority)}
                  className="whitespace-nowrap"
                >
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Add New Task Form */}
        {isAddingTask && (
          <Card className="p-6 mb-6">
            <h2 className="mb-4">Add New Task</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Title *</label>
                <Input
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Task title"
                />
              </div>
              
              <div>
                <label className="block text-sm mb-2">Description</label>
                <Textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Task description (optional)"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2">Category</label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm mb-2">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Task['priority'] })}
                    className="w-full p-2 border rounded-lg"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-2">Due Date</label>
                  <Input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="block text-sm mb-2">Assigned To</label>
                  <Input
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    placeholder="Vendor or person"
                  />
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button onClick={addNewTask}>Add Task</Button>
                <Button variant="outline" onClick={() => setIsAddingTask(false)}>Cancel</Button>
              </div>
            </div>
          </Card>
        )}

        {/* Task List */}
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <Card key={task.id} className={`p-4 border-l-4 ${getBorderColor(task.priority)}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <input 
                      type="checkbox" 
                      checked={task.status === 'completed'}
                      onChange={(e) => updateTaskStatus(task.id, e.target.checked ? 'completed' : 'todo')}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300"
                    />
                    <h3 className={task.status === 'completed' ? 'line-through text-muted-foreground' : ''}>
                      {task.title}
                    </h3>
                  </div>
                  
                  {task.description && (
                    <p className="text-sm text-muted-foreground mb-2">{task.description}</p>
                  )}
                  
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                    <span>{task.category}</span>
                    <span>Due: {task.dueDate}</span>
                    {task.assignedTo && <span>Assigned: {task.assignedTo}</span>}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('-', ' ')}
                    </Badge>
                    {new Date(task.dueDate) < new Date() && task.status !== 'completed' && (
                      <Badge className="bg-red-100 text-red-800">
                        Overdue
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="flex space-x-1 ml-4">
                  {task.status !== 'completed' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateTaskStatus(task.id, task.status === 'todo' ? 'in-progress' : 'completed')}
                    >
                      {task.status === 'todo' ? 'Start' : 'Complete'}
                    </Button>
                  )}
                  
                  <Button variant="ghost" size="sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </Button>
                  
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => deleteTask(task.id)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredTasks.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 012-2h2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h3 className="mb-2">No tasks found</h3>
            <p className="text-muted-foreground mb-4">Add your first task to get organized</p>
            <Button onClick={() => setIsAddingTask(true)}>Add Task</Button>
          </div>
        )}
      </div>
    </div>
  );
}