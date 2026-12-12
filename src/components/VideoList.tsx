import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Film, Clock, MessageSquare, Plus, Play, Trash2, MoreVertical, Upload } from 'lucide-react';
import { supabase } from '../supabase/client';
import { formatTime } from '../utils/timeFormat';

interface Video {
  id: string;
  title: string;
  url: string;
  duration: number;
  thumbnail_url: string | null;
  status: string;
  created_at: string;
  comment_count?: number;
}

interface VideoListProps {
  onSelectVideo: (videoId: string) => void;
  onUploadClick: () => void;
}

export const VideoList: React.FC<VideoListProps> = ({
  onSelectVideo,
  onUploadClick
}) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const { data: videosData, error: videosError } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (videosError) throw videosError;

      const videosWithCount = await Promise.all(
        (videosData || []).map(async (video) => {
          const { count } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('video_id', video.id);

          return {
            ...video,
            comment_count: count || 0
          };
        })
      );

      setVideos(videosWithCount);
    } catch (error) {
      console.error('获取视频列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId: string) => {
    if (!confirm('确定要删除这个视频吗？相关的所有评论也会被删除。')) return;

    setDeletingId(videoId);
    try {
      const { error } = await supabase
        .from('videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;

      setVideos(videos.filter(v => v.id !== videoId));
    } catch (error) {
      console.error('删除视频失败:', error);
      alert('删除失败，请重试');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-4">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">视频列表</h1>
            <p className="text-sm text-slate-400 mt-1">管理和审阅您的视频项目</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="#/upload"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <Upload size={20} />
              上传页面
            </a>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onUploadClick}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              快速上传
            </motion.button>
          </div>
        </div>
      </div>

      <main className="p-6">
        {videos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Film size={40} className="text-slate-600" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">还没有视频</h2>
            <p className="text-slate-400 mb-6">上传您的第一个视频开始审阅</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onUploadClick}
              className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl transition-colors flex items-center gap-2 mx-auto"
            >
              <Plus size={20} />
              上传视频
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-all"
              >
                <div
                  onClick={() => onSelectVideo(video.id)}
                  className="relative aspect-video bg-slate-800 cursor-pointer overflow-hidden"
                >
                  {video.thumbnail_url ? (
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <video
                      src={video.url}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      preload="metadata"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center"
                    >
                      <Play size={28} className="text-white ml-1" />
                    </motion.div>
                  </div>
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/70 rounded-lg text-xs text-white font-medium">
                    {formatTime(video.duration)}
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      onClick={() => onSelectVideo(video.id)}
                      className="font-medium text-white truncate cursor-pointer hover:text-blue-400 transition-colors flex-1"
                    >
                      {video.title}
                    </h3>
                    <div className="relative group/menu">
                      <button className="p-1 text-slate-500 hover:text-white transition-colors">
                        <MoreVertical size={18} />
                      </button>
                      <div className="absolute right-0 top-full mt-1 w-32 bg-slate-800 border border-slate-700 rounded-lg shadow-xl opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all z-10">
                        <button
                          onClick={() => handleDelete(video.id)}
                          disabled={deletingId === video.id}
                          className="w-full px-4 py-2 text-left text-red-400 hover:bg-slate-700 rounded-lg flex items-center gap-2 text-sm"
                        >
                          <Trash2 size={16} />
                          {deletingId === video.id ? '删除中...' : '删除'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {formatDate(video.created_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare size={14} />
                      {video.comment_count} 条评论
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
