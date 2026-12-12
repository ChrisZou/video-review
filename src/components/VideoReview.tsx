import React, { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { VideoPlayer } from './VideoPlayer';
import { CommentPanel } from './CommentPanel';
import { Layout } from './Layout';
import { ShareButton } from './ShareButton';
import { supabase } from '../supabase/client';
import { Users, Clock, MessageCircle } from 'lucide-react';
import { Comment, Reviewer, CommentStatus } from '../types';

interface VideoData {
  id: string;
  title: string;
  url: string;
  duration: number;
}

export const VideoReview: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const [video, setVideo] = useState<VideoData | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [currentUser, setCurrentUser] = useState<Reviewer | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVideoData();
    fetchReviewers();
    fetchCurrentUser();
  }, [videoId]);

  useEffect(() => {
    if (videoId) {
      fetchComments();
    }
  }, [videoId]);

  const fetchVideoData = async () => {
    if (!videoId) return;
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('id', videoId)
        .single();

      if (error) throw error;
      if (data) {
        setVideo({
          id: data.id,
          title: data.title,
          url: data.url,
          duration: data.duration || 0
        });
      }
    } catch (error) {
      console.error('获取视频失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviewers = async () => {
    try {
      const { data, error } = await supabase
        .from('reviewers')
        .select('*');

      if (error) throw error;
      if (data) {
        setReviewers(data.map(r => ({
          id: r.id,
          name: r.name,
          avatar: r.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${r.id}`,
          color: r.color || '#3b82f6'
        })));
      }
    } catch (error) {
      console.error('获取审阅者失败:', error);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const { data, error } = await supabase
        .from('reviewers')
        .select('*')
        .eq('name', '张导演')
        .single();

      if (error) throw error;
      if (data) {
        setCurrentUser({
          id: data.id,
          name: data.name,
          avatar: data.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.id}`,
          color: data.color || '#3b82f6'
        });
      }
    } catch (error) {
      console.error('获取当前用户失败:', error);
    }
  };

  const fetchComments = async () => {
    if (!videoId) return;
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          reviewer:reviewer_id (*)
        `)
        .eq('video_id', videoId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      if (data) {
        const commentMap = new Map<string, Comment>();
        const rootComments: Comment[] = [];

        data.forEach(c => {
          const comment: Comment = {
            id: c.id,
            videoTime: c.video_time,
            content: c.content,
            reviewer: {
              id: c.reviewer?.id || '',
              name: c.reviewer?.name || '未知用户',
              avatar: c.reviewer?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.reviewer?.id}`,
              color: c.reviewer?.color || '#3b82f6'
            },
            createdAt: new Date(c.created_at || Date.now()),
            status: c.status || 'pending',
            parentId: c.parent_id,
            replies: []
          };
          commentMap.set(c.id, comment);
        });

        data.forEach(c => {
          const comment = commentMap.get(c.id)!;
          if (c.parent_id) {
            const parent = commentMap.get(c.parent_id);
            if (parent) {
              parent.replies = parent.replies || [];
              parent.replies.push(comment);
            }
          } else {
            rootComments.push(comment);
          }
        });

        rootComments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        setComments(rootComments);
      }
    } catch (error) {
      console.error('获取评论失败:', error);
    }
  };

  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handleSeek = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handleCommentClick = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  const handleAddComment = async (content: string) => {
    if (!videoId || !currentUser) return;

    try {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          video_id: videoId,
          reviewer_id: currentUser.id,
          video_time: Math.floor(currentTime),
          content: content,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newComment: Comment = {
          id: data.id,
          videoTime: data.video_time,
          content: data.content,
          reviewer: currentUser,
          createdAt: new Date(),
          status: 'pending',
          replies: []
        };
        setComments(prev => [newComment, ...prev]);
      }
    } catch (error) {
      console.error('添加评论失败:', error);
      alert('评论添加失败，请重试');
    }
  };

  const handleAddReply = async (parentId: string, content: string) => {
    if (!videoId || !currentUser) return;

    try {
      const parentComment = comments.find(c => c.id === parentId);
      if (!parentComment) return;

      const { data, error } = await supabase
        .from('comments')
        .insert({
          video_id: videoId,
          reviewer_id: currentUser.id,
          video_time: parentComment.videoTime,
          content: content,
          parent_id: parentId,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newReply: Comment = {
          id: data.id,
          videoTime: data.video_time,
          content: data.content,
          reviewer: currentUser,
          createdAt: new Date(),
          status: 'pending',
          parentId: parentId
        };

        setComments(prev => prev.map(c => {
          if (c.id === parentId) {
            return {
              ...c,
              replies: [...(c.replies || []), newReply]
            };
          }
          return c;
        }));
      }
    } catch (error) {
      console.error('添加回复失败:', error);
      alert('回复添加失败，请重试');
    }
  };

  const handleUpdateStatus = async (commentId: string, status: CommentStatus) => {
    try {
      const { error } = await supabase
        .from('comments')
        .update({ status })
        .eq('id', commentId);

      if (error) throw error;

      setComments(prev => prev.map(c => {
        if (c.id === commentId) {
          return { ...c, status };
        }
        return c;
      }));
    } catch (error) {
      console.error('更新状态失败:', error);
      alert('状态更新失败，请重试');
    }
  };

  const activeReviewers = Array.from(
    new Set(comments.map(c => c.reviewer.id))
  ).map(id => reviewers.find(r => r.id === id)).filter(Boolean) as Reviewer[];

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
          />
        </div>
      </Layout>
    );
  }

  if (!video) {
    return (
      <Layout>
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white mb-2">视频不存在</h2>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
            >
              返回首页
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-slate-950 text-white pt-16 relative">
        <header className="fixed top-[106px] left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
          <div className="px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <h1 className="text-lg font-bold text-white">{video.title}</h1>
                  <div className="flex items-center gap-4 text-slate-400 text-sm mt-0.5">
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />
                      审阅中
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageCircle size={14} />
                      {comments.length} 条评论
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-sm flex items-center gap-1.5">
                    <Users size={16} />
                    协作者
                  </span>
                  <div className="flex items-center -space-x-2">
                    {activeReviewers.slice(0, 4).map((reviewer, index) => (
                      <motion.div
                        key={reviewer.id}
                        initial={{ scale: 0, x: -10 }}
                        animate={{ scale: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative group"
                      >
                        <img
                          src={reviewer.avatar}
                          alt={reviewer.name}
                          className="w-8 h-8 rounded-full border-2 border-slate-900 cursor-pointer hover:scale-110 transition-transform"
                          style={{ borderColor: reviewer.color }}
                        />
                        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          {reviewer.name}
                        </div>
                      </motion.div>
                    ))}
                    {activeReviewers.length > 4 && (
                      <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-xs font-medium text-slate-300">
                        +{activeReviewers.length - 4}
                      </div>
                    )}
                  </div>
                </div>

                <ShareButton videoId={video.id} />

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  完成审阅
                </motion.button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex h-[calc(100vh-128px)] pt-14">
          <div className="flex-1 p-6 flex flex-col">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 w-full h-full"
            >
              <VideoPlayer
                videoUrl={video.url}
                comments={comments}
                onTimeUpdate={handleTimeUpdate}
                onSeek={handleSeek}
                currentTime={currentTime}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-4 flex items-center justify-center gap-8 text-slate-500 text-sm"
            >
              {reviewers.slice(0, 4).map((reviewer) => (
                <div key={reviewer.id} className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: reviewer.color }}
                  />
                  <span>{reviewer.name}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="w-[420px] flex-shrink-0">
            {currentUser && (
              <CommentPanel
                comments={comments}
                currentTime={currentTime}
                onCommentClick={handleCommentClick}
                onAddComment={handleAddComment}
                onAddReply={handleAddReply}
                onUpdateStatus={handleUpdateStatus}
                currentUser={currentUser}
              />
            )}
          </div>
        </main>
      </div>
    </Layout>
  );
};
