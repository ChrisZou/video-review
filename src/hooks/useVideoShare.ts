import { useState, useCallback } from 'react';
import { supabase } from '../supabase/client';

export interface ShareLink {
  id: string;
  token: string;
  videoId: string;
  expiresAt: Date | null;
  isActive: boolean;
}

export function useVideoShare() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createShareLink = useCallback(async (videoId: string, expiresInDays?: number): Promise<ShareLink | null> => {
    setLoading(true);
    setError(null);

    try {
      const expiresAt = expiresInDays
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
        : null;

      const { data, error } = await supabase
        .from('video_shares')
        .insert({
          video_id: videoId,
          expires_at: expiresAt?.toISOString(),
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        return {
          id: data.id,
          token: data.share_token,
          videoId: data.video_id,
          expiresAt: data.expires_at ? new Date(data.expires_at) : null,
          isActive: data.is_active,
        };
      }
    } catch (err) {
      console.error('创建分享链接失败:', err);
      setError('创建分享链接失败');
    } finally {
      setLoading(false);
    }

    return null;
  }, []);

  const getVideoByShareToken = useCallback(async (token: string): Promise<{ videoId: string; isValid: boolean } | null> => {
    try {
      const { data, error } = await supabase
        .from('video_shares')
        .select('*')
        .eq('share_token', token)
        .single();

      if (error) return null;

      if (data) {
        const isExpired = data.expires_at && new Date(data.expires_at) < new Date();
        const isValid = data.is_active && !isExpired;

        return {
          videoId: data.video_id,
          isValid,
        };
      }
    } catch (err) {
      console.error('验证分享链接失败:', err);
    }

    return null;
  }, []);

  const deactivateShareLink = useCallback(async (token: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('video_shares')
        .update({ is_active: false })
        .eq('share_token', token);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('停用分享链接失败:', err);
      return false;
    }
  }, []);

  const generateShareUrl = useCallback((token: string): string => {
    return `${window.location.origin}/#/share/${token}`;
  }, []);

  return {
    createShareLink,
    getVideoByShareToken,
    deactivateShareLink,
    generateShareUrl,
    loading,
    error,
  };
}
