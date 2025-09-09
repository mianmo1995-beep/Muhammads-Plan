import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from '../kv_store.tsx';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export const authEndpoints = {
  // Sign up endpoint
  signup: async (c: any) => {
    try {
      const { email, password, userData = {} } = await c.req.json();
      
      if (!email || !password) {
        return c.json({ error: 'Email and password are required' }, 400);
      }
      
      // Create user with Supabase Auth
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        user_metadata: userData,
        email_confirm: true
      });
      
      if (error) {
        console.error('Signup error:', error);
        return c.json({ error: error.message }, 400);
      }
      
      // Create initial profile
      if (data.user) {
        const profile = {
          id: data.user.id,
          email,
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          role: userData.role || null,
          avatar: null,
          phone: userData.phone || '',
          location: userData.location || '',
          businessName: userData.businessName || '',
          onboardingComplete: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        await kv.set(`profile:${data.user.id}`, profile);
      }
      
      return c.json({ data, error: null });
    } catch (error) {
      console.error('Signup catch error:', error);
      return c.json({ error: 'Signup failed' }, 500);
    }
  }
};