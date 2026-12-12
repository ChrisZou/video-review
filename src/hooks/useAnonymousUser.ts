import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase/client';
import { generateFingerprint, generateRandomName, generateRandomColor } from '../utils/fingerprint';

export interface AnonymousUser {
  id: string;
  name: string;
  avatar: string;
  color: string;
  isAnonymous: boolean;
}

const STORAGE_KEY = 'video_review_anonymous_user';

export function useAnonymousUser() {
  const [user, setUser] = useState<AnonymousUser | null>(null);
  const [loading, setLoading] = useState(true);

  const createAnonymousUser = useCallback(async (): Promise<AnonymousUser | null> => {
    try {
      const fingerprint = generateFingerprint();
      const name = generateRandomName();
      const color = generateRandomColor();
      const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${crypto.randomUUID()}`;

      const { data, error } = await supabase
        .from('anonymous_users')
        .insert({
          fingerprint,
          name,
          color,
          avatar_url: avatar,
        })
        .select()
        .single();

      if (error) {
        if (error.message.includes('duplicate')) {
          const { data: existingData } = await supabase
            .from('anonymous_users')
            .select('*')
            .eq('fingerprint', fingerprint)
            .single();
          if (existingData) {
            const user: AnonymousUser = {
              id: existingData.id,
              name: existingData.name,
              avatar: existingData.avatar_url || avatar,
              color: existingData.color,
              isAnonymous: true,
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
            return user;
          }
        }
        throw error;
      }

      if (data) {
        const user: AnonymousUser = {
          id: data.id,
          name: data.name,
          avatar: data.avatar_url || avatar,
          color: data.color,
          isAnonymous: true,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return user;
      }
    } catch (error) {
      console.error('创建匿名用户失败:', error);
    }
    return null;
  }, []);

  useEffect(() => {
    const initUser = async () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser(parsed);
          setLoading(false);
          return;
        }

        const newUser = await createAnonymousUser();
        if (newUser) {
          setUser(newUser);
        }
      } catch (error) {
        console.error('初始化用户失败:', error);
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, [createAnonymousUser]);

  const refreshUser = useCallback(async () => {
    const newUser = await createAnonymousUser();
    if (newUser) {
      setUser(newUser);
    }
    return newUser;
  }, [createAnonymousUser]);

  return { user, loading, refreshUser };
}
