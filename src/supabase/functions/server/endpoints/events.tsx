import * as kv from '../kv_store.tsx';

export const eventEndpoints = {
  // Get user events
  getEvents: async (c: any) => {
    try {
      const user = c.get('user');
      const events = await kv.getByPrefix(`event:${user.id}:`);
      return c.json(events.map(item => item.value).sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch (error) {
      console.error('Get events error:', error);
      return c.json({ error: 'Failed to get events' }, 500);
    }
  },

  // Create new event
  createEvent: async (c: any) => {
    try {
      const user = c.get('user');
      const eventData = await c.req.json();
      
      const eventId = crypto.randomUUID();
      const event = {
        id: eventId,
        userId: user.id,
        ...eventData,
        status: 'planning',
        progress: 0,
        spent: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      await kv.set(`event:${user.id}:${eventId}`, event);
      return c.json(event);
    } catch (error) {
      console.error('Create event error:', error);
      return c.json({ error: 'Failed to create event' }, 500);
    }
  },

  // Update event
  updateEvent: async (c: any) => {
    try {
      const user = c.get('user');
      const eventId = c.req.param('id');
      const updates = await c.req.json();
      
      const existing = await kv.get(`event:${user.id}:${eventId}`);
      if (!existing) {
        return c.json({ error: 'Event not found' }, 404);
      }
      
      const updated = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      await kv.set(`event:${user.id}:${eventId}`, updated);
      return c.json(updated);
    } catch (error) {
      console.error('Update event error:', error);
      return c.json({ error: 'Failed to update event' }, 500);
    }
  }
};