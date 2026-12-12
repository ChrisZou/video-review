import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase/client';
import type { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      setState({
        user: session?.user ?? null,
        session: session ?? null,
        loading: false,
        error: null
      });
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setState(prev => ({
          ...prev,
          user: session?.user ?? null,
          session: session ?? null,
          loading: false
        }));
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name }
        }
      });

      if (error) throw error;

      return { success: true, data };
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error.message }));
      return { success: false, error: error.message };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      setState({
        user: data.user,
        session: data.session,
        loading: false,
        error: null
      });

      return { success: true, data };
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error.message }));
      return { success: false, error: error.message };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setState({
        user: null,
        session: null,
        loading: false,
        error: null
      });
      
      return { success: true };
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error.message, loading: false }));
      return { success: false, error: error.message };
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;

      return { success: true };
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error.message }));
      return { success: false, error: error.message };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const updateProfile = useCallback(async (updates: { name?: string; avatar_url?: string }) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', state.user?.id);

      if (error) throw error;

      return { success: true };
    } catch (error: any) {
      setState(prev => ({ ...prev, error: error.message }));
      return { success: false, error: error.message };
    } finally {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [state.user?.id]);

  return {
    ...state,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
    isAuthenticated: !!state.user
  };
}
