import * as kv from '../kv_store.tsx';

export const profileEndpoints = {
  // Get user profile
  getProfile: async (c: any) => {
    try {
      const user = c.get('user');
      const profile = await kv.get(`profile:${user.id}`);
      
      if (!profile) {
        // Create default profile
        const defaultProfile = {
          id: user.id,
          email: user.email,
          firstName: '',
          lastName: '',
          role: null,
          avatar: null,
          phone: '',
          location: '',
          businessName: '',
          onboardingComplete: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await kv.set(`profile:${user.id}`, defaultProfile);
        return c.json(defaultProfile);
      }
      
      return c.json(profile);
    } catch (error) {
      console.error('Get profile error:', error);
      return c.json({ error: 'Failed to get profile' }, 500);
    }
  },

  // Update user profile
  updateProfile: async (c: any) => {
    try {
      const user = c.get('user');
      const updates = await c.req.json();
      
      const existingProfile = await kv.get(`profile:${user.id}`) || {};
      const updatedProfile = {
        ...existingProfile,
        ...updates,
        id: user.id,
        email: user.email,
        updatedAt: new Date().toISOString()
      };
      
      await kv.set(`profile:${user.id}`, updatedProfile);
      return c.json(updatedProfile);
    } catch (error) {
      console.error('Update profile error:', error);
      return c.json({ error: 'Failed to update profile' }, 500);
    }
  }
};